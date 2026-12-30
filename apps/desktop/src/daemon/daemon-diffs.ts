// The diffs, one subject of the daemon: the answers to a client's reads of a
// work item's Changes tab, a source's files, one file's hunks and a file as a
// commit holds it, each read from git when asked (`diff-reads.ts`) and kept
// nowhere, the source `turn` between the snapshots of the work item's last
// turn (`turn-bounds.ts`), and of its Files tab, a folder of the worktree and
// a file it holds, read from the disk and git when asked (`file-reads.ts`) and
// kept nowhere. The root (`daemon.ts#Daemon`) builds it once, and passes it by
// name the state it reads that other subjects share and the acts of other
// subjects it calls (`DiffsUses`). What it alone reads and writes stands here;
// which source and which path a client's request may name is `diff-request.ts`'s.
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffSide, DiffSource, TurnInfo } from "../shared/protocol-diff";
import { type DiffPlace, fileAtCommit, sourceFile, sourceFileRead, sourceFiles, standing, whileStanding } from "./diff-reads";
import { folderNamed, pathNamed, sideNamed, sourceNamed } from "./diff-request";
import { readFolder, readWorktreeFile } from "./file-reads";
import type { Held, RepositoryStore } from "./repositories";
import { initializedIn } from "./submodule-look";
import type { TurnBounds } from "./turn-bounds";

/** The state of the daemon the diffs read that other subjects share, and the acts of other subjects they call, each by name. */
export interface DiffsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** The bounds of the panes' turns, which give each work item's last turn. */
  turns: Pick<TurnBounds, "read">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Has the lists tell every client that the work item's folder is gone, and answers whether they say so (`diff-reads.ts#whileStanding`). */
  tellGone: (held: Held) => boolean;
}

/** What a read is given of a work item. */
function placeOf({ item }: Held): DiffPlace {
  return { worktree: item.worktree, branch: item.branch, baseCommit: item.baseCommit, baseBranch: item.baseBranch };
}

/** The sides of the source `turn` where no turn of the work item was seen since the daemon started: the worktree against itself, which changed no file. */
const NO_TURN: { from: DiffSide; to: DiffSide } = { from: "worktree", to: "worktree" };

export class DiffsSubject {
  // The reads under way, which the daemon's close waits for, so it leaves no git at work.
  private readonly reading = new Set<Promise<void>>();
  private readonly store: DiffsUses["store"];
  private readonly turns: DiffsUses["turns"];
  private readonly isClosed: DiffsUses["isClosed"];
  private readonly send: DiffsUses["send"];
  private readonly tellGone: DiffsUses["tellGone"];

  constructor(uses: DiffsUses) {
    this.store = uses.store;
    this.turns = uses.turns;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.tellGone = uses.tellGone;
  }

  /**
   * Answers a client's request with what `read` gives it of the work item the
   * request names, or with an `error` whose sentence is what the read threw.
   * A read whose worktree went under it, or was gone, is refused once the
   * lists say so, or made again (`diff-reads.ts#whileStanding`, #1225).
   * A request that arrives after the daemon's close reads nothing, and an
   * answer read after it is not sent.
   */
  private answer(socket: WebSocket, requestId: number, workItemId: number, read: (held: Held) => Promise<ServerMessage>): void {
    if (this.isClosed()) return;
    const answered = (async () => {
      try {
        const held = this.store.workItem(workItemId);
        if (!held) throw new Error(`no work item ${String(workItemId)}`);
        const message = await whileStanding(held.item.worktree, () => read(held), () => this.tellGone(held));
        if (!this.isClosed()) this.send(socket, message);
      } catch (error) {
        if (!this.isClosed()) this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) });
      }
    })();
    this.reading.add(answered);
    void answered.finally(() => this.reading.delete(answered));
  }

  /** Sends a client the files of a source of the Changes tab, read now, at its `readDiffFiles`. */
  readDiffFiles(socket: WebSocket, message: Extract<ClientMessage, { type: "readDiffFiles" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const source = sourceNamed(message.source);
      const { place, turn } = await this.placeFor(held, source);
      const { sides, files, failed } = place === null ? { sides: NO_TURN, files: [], failed: undefined } : await sourceFiles(place, source);
      const leavesOut = place !== null && source.kind === "turn" ? await initializedIn(place.worktree) : [];
      return { type: "diffFiles", requestId: message.requestId, workItemId: held.item.id, source, sides, files, turn, ...(leavesOut.length === 0 ? {} : { leavesOut }), ...(failed === undefined ? {} : { filterFailed: failed }) };
    });
  }

  /** Sends a client the hunks of one path of a source, read now, at its `readDiffFile`. */
  readDiffFile(socket: WebSocket, message: Extract<ClientMessage, { type: "readDiffFile" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const source = sourceNamed(message.source);
      const path = pathNamed(message.path);
      const { place } = await this.placeFor(held, source);
      return { type: "diffFile", requestId: message.requestId, workItemId: held.item.id, source, path, body: place === null ? { kind: "gone" } : await sourceFile(place, source, path, { shows: true }) };
    });
  }

  /**
   * What a source is read at, and the turn its answer carries: for every
   * source but `turn`, the work item's place and no turn; for `turn`, the
   * place with the trees of the work item's last turn and that turn, or no
   * place and no turn where none was seen since the daemon started. It throws
   * the sentence a worktree that is gone, or a turn whose snapshot failed, is
   * refused with.
   */
  private async placeFor(held: Held, source: DiffSource): Promise<{ place: DiffPlace | null; turn: TurnInfo | null }> {
    if (source.kind !== "turn") return { place: placeOf(held), turn: null };
    standing(held.item.worktree);
    const read = await this.turns.read(held.item.id);
    return read === null ? { place: null, turn: null } : { place: { ...placeOf(held), turn: read }, turn: read.info };
  }

  /**
   * What one path of a source a client named holds, read now, with the sides
   * the source was read between, for the add of a line comment
   * (`daemon-line-comments.ts#LineCommentsSubject`): the source and the path
   * are read as a `readDiffFile`'s are (`diff-request.ts`), and the source
   * `turn` where no turn of the work item was seen since the daemon started
   * holds the path as gone.
   * It throws the sentence a `readDiffFile` is refused with.
   */
  async fileWithSides(held: Held, sourceValue: unknown, pathValue: unknown): Promise<{ source: DiffSource; path: string; sides: { from: DiffSide; to: DiffSide }; body: DiffFileBody }> {
    const source = sourceNamed(sourceValue);
    const path = pathNamed(pathValue);
    const { place } = await this.placeFor(held, source);
    return { source, path, ...(place === null ? { sides: NO_TURN, body: { kind: "gone" } } : await sourceFileRead(place, source, path)) };
  }

  /** Sends a client a file as a commit holds it, at its `readFileAt`. */
  readFileAt(socket: WebSocket, message: Extract<ClientMessage, { type: "readFileAt" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const path = pathNamed(message.path);
      // The commit is a client's, so it is read as whatever arrived; `diff-reads.ts` refuses a text that is no hash, and one git reads as a branch's or a tag's name.
      const commit = String(message.commit as unknown);
      return { type: "fileAt", requestId: message.requestId, workItemId: held.item.id, commit, path, ...(await fileAtCommit(held.item.worktree, commit, path)) };
    });
  }

  /** Sends a client the entries of a folder of the work item's worktree, read now, at its `readFolder`. */
  readFolder(socket: WebSocket, message: Extract<ClientMessage, { type: "readFolder" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const path = folderNamed(message.path);
      return { type: "folder", requestId: message.requestId, workItemId: held.item.id, path, ...(await readFolder(placeOf(held), path)) };
    });
  }

  /** Sends a client the file the work item's worktree holds at a path, read now, at its `readWorktreeFile`. */
  readWorktreeFile(socket: WebSocket, message: Extract<ClientMessage, { type: "readWorktreeFile" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const path = pathNamed(message.path);
      const since = sideNamed(message.since);
      return { type: "worktreeFile", requestId: message.requestId, workItemId: held.item.id, path, ...(await readWorktreeFile(placeOf(held), path, since)) };
    });
  }

  /** The end of every read under way, which the daemon's close waits for. */
  close(): Promise<void> {
    return Promise.all([...this.reading]).then(() => undefined);
  }
}
