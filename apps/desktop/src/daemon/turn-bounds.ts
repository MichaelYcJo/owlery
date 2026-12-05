// The bounds of a pane's turn, one subject of the daemon: the start and the
// end of each turn of a pane whose agent reports through hooks, each bounded
// by a snapshot of the work item's worktree (`worktree-snapshot.ts`), and the
// last turn of each work item, which the source `turn` of the Changes tab
// reads (`daemon-diffs.ts`). The snapshots of one worktree are written one at
// a time, in the order their events came. The panes hand it their events
// (`daemon-panes.ts`), and the hook socket holds the prompt's connection until
// the start snapshot is written or failed (`hooks.ts#HookServer`). It keeps
// what it knows in memory alone, so a daemon that restarted knows no turn.
import type { TurnInfo } from "../shared/protocol-diff";
import { HOOK_WAIT_MS } from "./hooks";

/** What ended a turn. */
export type TurnEnd = NonNullable<TurnInfo["endedBy"]>;

/** A snapshot as it came out: its tree, or git's words where it failed. */
type Snapshot = { tree: string } | { failed: string };

/** A snapshot being written, as it comes out. */
function cameOut(writing: Promise<string>): Promise<Snapshot> {
  return writing.then(
    (tree): Snapshot => ({ tree }),
    (error: unknown): Snapshot => ({ failed: error instanceof Error ? error.message : String(error) }),
  );
}

/**
 * How long one snapshot is given before it fails: 30 s. The snapshots
 * `frame/design.md` *Grounding* G8 timed took 0.151 to 0.197 s, in a worktree
 * of 710 tracked files and in one of 50,000, and the prompt's hook over a
 * real snapshot 77 to 91 ms (G14). The bound leaves 150 times the longest of
 * them for a worktree larger still, or whose untracked files git hashes
 * first, on a machine under load. Past it no archive, read, close or prompt
 * waits on the snapshot any longer.
 */
export const SNAPSHOT_BOUND_MS = 30_000;

/** The sentence a snapshot past its bound fails with, in place of git's words. */
export function snapshotOverSays(boundMs: number): string {
  return `Git did not write the snapshot within ${String(boundMs / 1000)} s, so Owlery ended it.`;
}

export interface TurnBoundsOptions {
  /** Writes a snapshot of a worktree and gives its tree; it throws where it cannot, and ends its git where `ended` aborts. */
  snapshot: (worktree: string, ended: AbortSignal) => Promise<string>;
  /** How long one snapshot is given before it fails; `SNAPSHOT_BOUND_MS` when absent. */
  boundMs?: number;
  /** A pane's name as a turn names it, or null where the daemon lists no such pane. */
  nameOf: (paneId: number) => string | null;
  /** How long the prompt's hook waits for the start snapshot, past which the turn's start was read late; `HOOK_WAIT_MS` when absent. */
  waitMs?: number;
  now?: () => number;
}

/** A turn as the daemon keeps it: its pane, its work item and worktree, its times, what ended it, and its two snapshots as they come out. */
interface Turn {
  paneId: number;
  workItemId: number;
  worktree: string;
  /** The pane's name when the turn started, which names the turn where the pane is gone. */
  pane: string;
  startedAt: number;
  endedAt: number | null;
  endedBy: TurnEnd | null;
  lateStart: boolean;
  beside: boolean;
  start: Promise<Snapshot>;
  end: Promise<Snapshot> | null;
}

/** The last turn of a work item, read: what the daemon sends of it, and the two trees its source is read between. A running turn is read to a snapshot of the worktree at the read. */
export interface TurnRead {
  info: TurnInfo;
  from: string;
  to: string;
  running: boolean;
}

export class TurnBounds {
  // The turn each pane runs, by the pane's id, in the order the turns started.
  private readonly running = new Map<number, Turn>();
  // The turn of each work item that ended last, by the work item's id.
  private readonly last = new Map<number, Turn>();
  // The last snapshot of each worktree under way or waiting, which the next one waits for.
  private readonly queues = new Map<string, Promise<Snapshot>>();
  private closed = false;

  constructor(private readonly options: TurnBoundsOptions) {}

  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  /**
   * Starts a turn of a pane at its prompt, and gives the promise that
   * settles once the turn's start snapshot is written or failed, which the
   * prompt's hook waits for. A prompt while the pane's turn runs starts no
   * second turn and waits for nothing, and so does one after the close. A
   * turn that starts while another pane of the work item runs one marks
   * both as beside each other.
   */
  started(paneId: number, workItemId: number, worktree: string): Promise<void> {
    if (this.closed || this.running.has(paneId)) return Promise.resolve();
    const startedAt = this.now();
    const turn: Turn = { paneId, workItemId, worktree, pane: this.options.nameOf(paneId) ?? "", startedAt, endedAt: null, endedBy: null, lateStart: false, beside: false, start: this.write(worktree), end: null };
    for (const other of this.running.values()) {
      if (other.workItemId !== workItemId) continue;
      other.beside = true;
      turn.beside = true;
    }
    this.running.set(paneId, turn);
    return turn.start.then(() => {
      // The hook stopped waiting at its wait, so a start written after it was read late.
      if (this.now() - startedAt > (this.options.waitMs ?? HOOK_WAIT_MS)) turn.lateStart = true;
    });
  }

  /** Ends the turn a pane runs, by `by`, and writes its end snapshot; it ends nothing where the pane runs none, or after the close. The turn is then its work item's last. */
  ended(paneId: number, by: TurnEnd): void {
    const turn = this.running.get(paneId);
    if (this.closed || turn === undefined) return;
    this.running.delete(paneId);
    turn.endedAt = this.now();
    turn.endedBy = by;
    turn.end = this.write(turn.worktree);
    this.last.set(turn.workItemId, turn);
  }

  /**
   * The last turn of a work item, read: the running turn that started last,
   * read against a snapshot of the worktree taken now, or where none runs,
   * the turn that ended last, read between its two snapshots. Null where no
   * turn of the work item was seen since the daemon started. It throws the
   * sentence a turn whose snapshot failed is refused with.
   */
  async read(workItemId: number): Promise<TurnRead | null> {
    let turn: Turn | undefined;
    for (const running of this.running.values()) if (running.workItemId === workItemId) turn = running;
    turn ??= this.last.get(workItemId);
    if (turn === undefined) return null;
    const from = TurnBounds.treeOf(await turn.start, "started");
    const to = turn.end === null ? TurnBounds.treeOf(await this.bounded(turn.worktree), "read") : TurnBounds.treeOf(await turn.end, "ended");
    const info: TurnInfo = { paneId: turn.paneId, pane: this.options.nameOf(turn.paneId) ?? turn.pane, startedAt: turn.startedAt, endedAt: turn.endedAt, endedBy: turn.endedBy, lateStart: turn.lateStart, beside: turn.beside };
    return { info, from, to, running: turn.end === null };
  }

  /** The end of every snapshot under way or waiting; after it, no event writes one. */
  close(): Promise<void> {
    this.closed = true;
    return Promise.all([...this.queues.values()]).then(() => undefined);
  }

  /** The end of every snapshot of the worktree under way or waiting, written or failed. An act that removes the worktree after it ended the panes waits for it, so the turn a pane's end cut is bounded by the worktree as the pane left it (`daemon-archive.ts#ArchiveSubject`). */
  written(worktree: string): Promise<void> {
    return (this.queues.get(worktree) ?? Promise.resolve()).then(() => undefined);
  }

  /** A snapshot's tree, or the sentence a turn whose snapshot failed is refused with, which names the snapshot: the start's, the end's, or the one a read of a running turn wrote. */
  private static treeOf(snapshot: Snapshot, when: "started" | "ended" | "read"): string {
    if ("tree" in snapshot) return snapshot.tree;
    const at = when === "read" ? "when the running turn was read" : `when the turn ${when}`;
    throw new Error(`Owlery could not take the snapshot of the worktree ${at}, so it cannot read the turn: ${snapshot.failed}`);
  }

  /** Writes a snapshot of the worktree, which fails at its bound: its git is ended, and the snapshot comes out failed with `snapshotOverSays` whether or not the git has ended. */
  private bounded(worktree: string): Promise<Snapshot> {
    const boundMs = this.options.boundMs ?? SNAPSHOT_BOUND_MS;
    const ended = new AbortController();
    let timer: NodeJS.Timeout | undefined;
    const over = new Promise<Snapshot>((resolve) => {
      timer = setTimeout(() => {
        ended.abort();
        resolve({ failed: snapshotOverSays(boundMs) });
      }, boundMs);
    });
    const writing = cameOut(Promise.resolve().then(() => this.options.snapshot(worktree, ended.signal)));
    return Promise.race([writing, over]).finally(() => clearTimeout(timer));
  }

  /** Writes a snapshot of the worktree once the one before it has come out, each within its bound (`bounded`). */
  private write(worktree: string): Promise<Snapshot> {
    const before = this.queues.get(worktree) ?? Promise.resolve<Snapshot>({ tree: "" });
    const written = before.then(() => this.bounded(worktree));
    this.queues.set(worktree, written);
    // The queue of a worktree whose last snapshot came out is let go, so the map holds only the worktrees with a snapshot under way.
    void written.then(() => {
      if (this.queues.get(worktree) === written) this.queues.delete(worktree);
    });
    return written;
  }
}
