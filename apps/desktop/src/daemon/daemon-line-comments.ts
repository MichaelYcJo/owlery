// The line comments, one subject of the daemon: a client's read, add, edit
// and removal of a work item's pending comments, kept in the store of the run
// folder (`line-comments.ts`), and the send that writes them as one batch's
// record (`comment-batch.ts`), commits it in the work item's worktree and
// starts the daemon's chain for it, or leaves the batch at the head for the
// next `owed` a session of the work item runs, typing nothing into any pane.
// The pass the batch owes is the order's (`chain/step.ts#stepOwed`), run in
// both chains by `comment-stages.ts`. The root (`daemon.ts#Daemon`) builds it
// once, and passes it by name the state it reads that other subjects share
// and the acts of other subjects it calls (`LineCommentsUses`).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffLine } from "../shared/protocol-diff";
import { LINE_COMMENT_CHARS, type SpanEnd } from "../shared/protocol-line-comments";
import { SKELETONS } from "../shared/protocol-skeletons";
import type { PaneStage } from "../shared/protocol-work-item";
import { COMMENTS_FOLDER, ROUTING_TRAILER, batchNumber, commentsSubject } from "./chain/record-names";
import { dayOf } from "./chain/routing";
import { ChainStop } from "./chain/says";
import { skeletonOf } from "./chain/skeletons";
import { batchesOwed } from "./chain/standing";
import { inFolder } from "./chain/step";
import { batchRecordText, lineWritten, locatable } from "./comment-batch";
import { filesAt, uncommittedPaths, worktreeHead } from "./commit-reads";
import type { DiffsSubject } from "./daemon-diffs";
import { workItemDirectory } from "./decision-record";
import type { LineCommentStore } from "./line-comments";
import type { Held, RepositoryStore } from "./repositories";
import { WorkflowRefusal } from "./workflow";
import type { WorkflowReader } from "./workflow-choice";
import { type CommitBounds, commitPaths, whyNoCommit } from "./worktree-stands";

/** The state of the daemon the line comments read that other subjects share, and the acts of other subjects they call, each by name. */
export interface LineCommentsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** The store of the pending comments. */
  comments: LineCommentStore;
  /** The work items whose chain is running or waits before a stage, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** The reads of a work item's Changes tab, which an add reads its lines through. */
  diffs: Pick<DiffsSubject, "fileWithSides">;
  /** The reader of a work item's workflow at a commit. */
  workflowOf: WorkflowReader;
  /** The daemon's clock. */
  now: () => number;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after a change of a work item's count of comments. */
  broadcastInbox: () => void;
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Why nothing can run in the work item, as an archive or a delete under way, or null. */
  whyNoRun: (workItemId: number) => string | null;
  /** Whether a live pane or a headless session of the work item is working. */
  works: (workItemId: number) => boolean;
  /** The stage a pane's session runs in the work item, its worktree's broad gate among it, or null. */
  paneStageOf: (item: Held["item"]) => PaneStage | null;
  /** Runs an act after every commit of the person's words under way in the worktree, and before the next. */
  inWorktree: <T>(worktree: string, act: () => Promise<T>) => Promise<T>;
  /** Starts the work item's chain, as a person's word does, or throws why it cannot start (`daemon.ts#Daemon.startChain`). */
  startChain: (workItemId: number, byPerson: boolean) => Promise<void>;
  /** Reads the work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
}

/** The sentence an add or an edit of words that hold no character but white space is refused with. */
export const NO_WORDS = "A comment needs words. Write what should change before you save it.";

/** The sentence an add whose ends do not read, or whose end the source draws before its start, is refused with. */
export const NO_SPAN = 'A comment names each end of its span by its side, "old" or "new", and a line of 1 or more there, and its end is drawn no earlier than its start.';

/** The sentence an add whose ends stand in two hunks is refused with. */
export const ACROSS_HUNKS = "A comment's lines stand in one hunk. Leave a comment on each hunk's lines.";

/** The sentence an add whose lines the source no longer draws is refused with. */
export const LINES_GONE = "Those lines are no longer in the diff. Read the file again, and comment on the lines it shows now.";

/** The sentence an add whose span holds a line with a carriage return before its end is refused with. */
export const CARRIAGE_RETURN = "A line of that span holds a carriage return before its end, which the comment's record cannot keep as written.";

/** The sentence a send with no pending comment is refused with. */
export const NOTHING_PENDING = "The work item holds no pending comment to send.";

/** The sentence a send is refused with while the work item's chain runs or waits before a stage. */
export const CHAIN_RUNS = "The work item's chain is running, or waits before a stage. Send the comments once it rests.";

/** The sentence a send is refused with while a session of the work item works. */
export const SESSION_WORKS = "A session of the work item is working. Send the comments once it has finished.";

/** The sentence a send is refused with for a work item that keeps no records. */
export const NO_RECORDS = "The work item keeps no records in its worktree, so a batch of comments has nowhere to stand. Set up the records in the repository, and bring them onto this branch.";

/** The sentence a send is refused with for a work item on the direct route. */
export const DIRECT_ROUTE = "The work item is on the direct route, which keeps no records for a batch of comments to stand in.";

/** The sentence an add or an edit of words past `LINE_COMMENT_CHARS` is refused with. */
export function tooManyChars(count: number): string {
  return `A comment holds ${String(LINE_COMMENT_CHARS)} characters at most, and this one holds ${String(count)}.`;
}

/** The sentence an add on a path a `location:` line cannot name is refused with. */
export function unlocatableSays(path: string): string {
  return `Owlery cannot comment on \`${path}\`: a review finding's location cannot name a path that holds white space, a colon, a \`#\` or a backtick, or that opens with \`/\`.`;
}

/** The sentence an edit or a removal of a comment the work item no longer holds pending is refused with. */
export function notPendingSays(commentId: unknown): string {
  return `Comment ${String(commentId)} is no longer pending: it was sent or removed.`;
}

/** The sentence a send is refused with while a pane of the work item runs a stage of its chain, or its worktree's broad gate runs or waits for its turn. */
export function paneStageSays(stage: PaneStage): string {
  return stage.kind === "gate" ? "The worktree's broad gate is running, or waits for its turn. Send the comments once it has ended." : "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.";
}

/** The sentence a send is refused with where the worktree holds a change or an untracked file outside the work item's directory. */
export function looseSays(paths: readonly string[]): string {
  return `The worktree holds a change no commit holds, at ${paths[0] ?? ""}${paths.length > 1 ? ` and ${String(paths.length - 1)} more` : ""}. Commit it or remove it before you send, so the crafter's pass starts from a committed tree.`;
}

/** The sentence a send is refused with where the work item's workflow runs a skeleton that holds no fix pass. */
export function noFixPassSays(skeleton: string): string {
  return `The work item's workflow runs the skeleton ${skeleton}, which holds no fix pass to run the comments' pass as.`;
}

/** The sentence a send is refused with while a batch of the work item stands open. */
export function batchOpenSays(batch: number): string {
  return `Batch ${String(batch)} of the work item's comments stands open: its pass has not closed every comment. Send the next batch once it has.`;
}

/** The person's words as a comment keeps them: each line end written as `\n`, and the white space at both ends taken off. It throws the sentence words that are no text, hold nothing else, or hold more than `LINE_COMMENT_CHARS` characters are refused with. */
export function wordsOf(value: unknown): string {
  const text = (typeof value === "string" ? value : "").replace(/\r\n?/gu, "\n").trim();
  if (text === "") throw new Error(NO_WORDS);
  const count = [...text].length;
  if (count > LINE_COMMENT_CHARS) throw new Error(tooManyChars(count));
  return text;
}

/**
 * The lines a file's hunks draw for a span: each line from the one `start`
 * names to the one `end` names, each by its side and its number there, in
 * the hunk's order, the other side's lines between them among it, so a
 * removed line at either end is held. It is "gone" where an end is not drawn,
 * as where the source no longer changes the line, and where the file holds
 * no hunks; "across" where the ends stand in two hunks; and "reversed" where
 * the end is drawn before the start.
 */
export function spanLines(body: DiffFileBody, start: SpanEnd, end: SpanEnd): DiffLine[] | "gone" | "across" | "reversed" {
  if (body.kind !== "text") return "gone";
  const at = (named: SpanEnd) => {
    for (const hunk of body.hunks) {
      const index = hunk.lines.findIndex((line) => line[named.side] === named.line);
      if (index !== -1) return { hunk, index };
    }
    return null;
  };
  const from = at(start);
  const to = at(end);
  if (from === null || to === null) return "gone";
  if (from.hunk !== to.hunk) return "across";
  return to.index < from.index ? "reversed" : from.hunk.lines.slice(from.index, to.index + 1);
}

/** The side a span's lines are addressed on, and its first and last number there: the new side where a line has a new number, and the old side otherwise (`protocol-line-comments.ts#LineComment`). */
export function spanAddress(lines: readonly DiffLine[]): { side: "old" | "new"; first: number; last: number } {
  const side = lines.some((line) => line.new !== null) ? "new" : "old";
  const numbers = lines.flatMap((line) => (line[side] === null ? [] : [line[side]]));
  return { side, first: numbers[0]!, last: numbers[numbers.length - 1]! };
}

/** An end of a span as a request names it, or null where it does not read. */
function endOf(value: unknown): SpanEnd | null {
  if (typeof value !== "object" || value === null) return null;
  const { side, line } = value as Record<string, unknown>;
  return (side === "old" || side === "new") && counted(line) ? { side, line } : null;
}

/** Whether a value is a whole number of 1 or more. */
const counted = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 1;

export class LineCommentsSubject {
  // The last message of each work item's comments, by its id: each runs once the one before it has been answered.
  private readonly turns = new Map<number, Promise<void>>();
  // The messages under way, which the daemon's close waits for, so it leaves no git at work.
  private readonly underWay = new Set<Promise<void>>();
  private readonly uses: LineCommentsUses;

  constructor(uses: LineCommentsUses) {
    this.uses = uses;
  }

  /**
   * Answers a client's request once every message of the work item before it
   * has been answered, with what `act` gives it, or with an `error` whose
   * sentence is what `act` threw. A request that arrives after the daemon's
   * close does nothing, and an answer made after it is not sent.
   */
  private answer(socket: WebSocket, requestId: number, workItemId: number, act: (held: Held) => Promise<ServerMessage>): void {
    if (this.uses.isClosed()) return;
    const id = Number.isSafeInteger(workItemId) ? workItemId : -1;
    const answered = (this.turns.get(id) ?? Promise.resolve()).then(async () => {
      try {
        const held = this.uses.store.workItem(workItemId);
        if (!held) throw new Error(`no work item ${String(workItemId)}`);
        const message = await act(held);
        if (!this.uses.isClosed()) this.uses.send(socket, message);
      } catch (error) {
        if (!this.uses.isClosed()) this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) });
      }
    });
    this.turns.set(id, answered);
    this.underWay.add(answered);
    void answered.finally(() => {
      this.underWay.delete(answered);
      if (this.turns.get(id) === answered) this.turns.delete(id);
    });
  }

  /** Tells every client that the work item's comments changed, after the lists where their count changed too, so a client that reads them again reads the change. */
  private changed(workItemId: number, counted: boolean): void {
    if (counted) this.uses.broadcastInbox();
    this.uses.broadcast({ type: "lineCommentsChanged", workItemId });
  }

  /** The work item's pending comments, as a `lineComments` answers the request. */
  private listed(requestId: number, held: Held): ServerMessage {
    return { type: "lineComments", requestId, workItemId: held.item.id, comments: this.uses.comments.list(held.item.id) };
  }

  /** Sends a client a work item's pending comments, at its `readLineComments`. */
  readLineComments(socket: WebSocket, message: Extract<ClientMessage, { type: "readLineComments" }>): void {
    this.answer(socket, message.requestId, message.workItemId, (held) => Promise.resolve(this.listed(message.requestId, held)));
  }

  /**
   * Adds a pending comment at a client's `addLineComment`: the words as
   * `wordsOf` keeps them, a path a `location:` line can name, and the lines
   * the source draws for the span, read again from git now with the source's
   * sides, each line kept with its carriage return at its end. For a `commit`
   * source the comment keeps the commit whole, from the sides the read gave.
   */
  addLineComment(socket: WebSocket, message: Extract<ClientMessage, { type: "addLineComment" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const text = wordsOf(message.text);
      const start = endOf(message.start);
      const end = endOf(message.end);
      if (start === null || end === null || (start.side === end.side && end.line < start.line)) throw new Error(NO_SPAN);
      if (typeof message.path === "string" && !locatable(message.path)) throw new Error(unlocatableSays(message.path));
      const read = await this.uses.diffs.fileWithSides(held, message.source, message.path);
      const lines = spanLines(read.body, start, end);
      if (lines === "gone") throw new Error(LINES_GONE);
      if (lines === "across") throw new Error(ACROSS_HUNKS);
      if (lines === "reversed") throw new Error(NO_SPAN);
      if (lines.some((line) => lineWritten(line.text) === null)) throw new Error(CARRIAGE_RETURN);
      const to = read.sides.to;
      const source = read.source.kind === "commit" && typeof to === "object" && "commit" in to ? { kind: "commit" as const, commit: to.commit } : read.source;
      this.uses.comments.add(held.item.id, { source, path: read.path, ...spanAddress(lines), sides: read.sides, lines, text });
      this.changed(held.item.id, true);
      return this.listed(message.requestId, held);
    });
  }

  /** Sets a pending comment's words at a client's `editLineComment`, as `wordsOf` keeps them. */
  editLineComment(socket: WebSocket, message: Extract<ClientMessage, { type: "editLineComment" }>): void {
    this.answer(socket, message.requestId, message.workItemId, (held) => {
      const text = wordsOf(message.text);
      if (this.uses.comments.edit(held.item.id, message.commentId, text) === null) throw new Error(notPendingSays(message.commentId));
      this.changed(held.item.id, false);
      return Promise.resolve(this.listed(message.requestId, held));
    });
  }

  /** Removes a pending comment at a client's `removeLineComment`. */
  removeLineComment(socket: WebSocket, message: Extract<ClientMessage, { type: "removeLineComment" }>): void {
    this.answer(socket, message.requestId, message.workItemId, (held) => {
      if (!this.uses.comments.remove(held.item.id, message.commentId)) throw new Error(notPendingSays(message.commentId));
      this.changed(held.item.id, true);
      return Promise.resolve(this.listed(message.requestId, held));
    });
  }

  /**
   * Sends a work item's pending comments as one batch at a client's
   * `sendLineComments`: where `whyNoSend` gives no reason against it, and
   * `whyRunsNow` none in the worktree's turn, after every commit of the
   * person's words under way there, it writes them as the record
   * `trail/comments/batch-<N>.md` of the work item's directory, `<N>` one
   * past the highest batch the head holds, and commits that record alone,
   * with the send's subject and the routing's trailer.
   * Then the store lets the sent comments go, the branch is read again, so the
   * lists carry the inspection the batch lapsed, and where the daemon ran a
   * chain for the work item the send starts it, and says why where it did not
   * start. Where the commit fails, the record is removed and the comments stay
   * pending.
   */
  sendLineComments(socket: WebSocket, message: Extract<ClientMessage, { type: "sendLineComments" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const { id, worktree, branch } = held.item;
      const comments = this.uses.comments.list(id);
      if (comments.length === 0) throw new Error(NOTHING_PENDING);
      const why = await this.whyNoSend(held);
      if (why !== null) throw new Error(why);
      const directory = workItemDirectory(worktree, branch);
      if (directory === null || branch === null) throw new Error(NO_RECORDS);
      const folder = join(directory, COMMENTS_FOLDER);
      const { batch, commit } = await this.uses.inWorktree(worktree, async () => {
        // What runs is read again in the worktree's turn, as `daemon-word.ts#WordSubject.commitOwed` reads it, so a chain stored running while the send read git refuses the send.
        const runs = this.whyRunsNow(held);
        if (runs !== null) throw new Error(runs);
        const head = await worktreeHead(worktree);
        const batch = Math.max(0, ...(await filesAt(worktree, head, relative(worktree, folder))).map((path) => batchNumber(basename(path)) ?? 0)) + 1;
        const file = join(folder, `batch-${String(batch)}.md`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, batchRecordText({ workItem: basename(directory), batch, sent: dayOf(this.uses.now()), head, comments }));
        try {
          await commitPaths(worktree, branch, [relative(worktree, file)], commentsSubject(batch), [`${ROUTING_TRAILER}: ${basename(directory)}`], this.uses.commitBounds());
        } catch (error) {
          rmSync(file, { force: true });
          throw error;
        }
        return { batch, commit: await worktreeHead(worktree) };
      });
      this.uses.comments.release(id, comments.map((comment) => comment.id));
      this.changed(id, true);
      this.uses.readBranchNow(id);
      let started: string | null = null;
      if (held.item.chain !== null) await this.uses.startChain(id, true).catch((error: unknown) => (started = error instanceof Error ? error.message : String(error)));
      return { type: "lineCommentsSent", requestId: message.requestId, workItemId: id, batch, commit, to: held.item.chain === null ? "pane" : "chain", started };
    });
  }

  /**
   * Why a send of the work item's comments is refused now, as a sentence the
   * window shows, or null where nothing refuses it, read in this order: an
   * archive or a delete under way; the work item's chain running or waiting
   * before a stage; a session of it working; a pane of it running a stage of
   * its chain, or its worktree's broad gate running or waiting for its turn;
   * no branch or no directory of its own, the direct route among them; a
   * worktree not on its branch or one a rebase, a merge, a cherry-pick, a
   * revert or a `git am` is under way in; a change or an untracked file
   * outside the work item's directory; a workflow whose skeleton holds no
   * fix pass at the head, or which does not read; and a batch at the head
   * that holds a comment with no close block, or that the order's reader
   * refuses.
   */
  private async whyNoSend(held: Held): Promise<string | null> {
    const runs = this.whyRunsNow(held);
    if (runs !== null) return runs;
    const { item } = held;
    const directory = workItemDirectory(item.worktree, item.branch);
    if (directory === null || item.branch === null) return item.route?.route === "direct" ? DIRECT_ROUTE : NO_RECORDS;
    const why = await whyNoCommit(item.worktree, item.branch);
    if (why !== null) return `Owlery cannot commit the batch in the worktree now: ${why}.`;
    const inside = relative(item.worktree, directory);
    const loose = (await uncommittedPaths(item.worktree)).filter((path) => !inFolder(path, inside));
    if (loose.length > 0) return looseSays(loose);
    const head = await worktreeHead(item.worktree);
    try {
      const skeleton = skeletonOf(await this.uses.workflowOf(item.worktree, directory, head));
      if (!SKELETONS[skeleton].stages.some(({ stage: kind }) => kind === "fix-pass")) return noFixPassSays(skeleton);
      const open = await batchesOwed(item.worktree, head, inside);
      if (open !== null) return batchOpenSays(open.batch);
    } catch (error) {
      if (error instanceof WorkflowRefusal || error instanceof ChainStop) return error.message;
      throw error;
    }
    return null;
  }

  /** The causes of `whyNoSend` that the daemon holds without git, read in its order: an archive or a delete under way, the chain running or waiting before a stage, a session of the work item working, and a pane of it running a stage or its worktree's broad gate. */
  private whyRunsNow({ item }: Held): string | null {
    const gone = this.uses.whyNoRun(item.id);
    if (gone !== null) return gone;
    if (this.uses.chains.has(item.id)) return CHAIN_RUNS;
    if (this.uses.works(item.id)) return SESSION_WORKS;
    const stage = this.uses.paneStageOf(item);
    return stage === null ? null : paneStageSays(stage);
  }

  /** Each message of the comments under way, which the daemon's close waits for. */
  close(): Promise<void> {
    return Promise.all([...this.underWay]).then(() => undefined);
  }
}
