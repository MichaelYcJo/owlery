// The diffs, one subject of the daemon: the answers to a client's reads of a
// work item's Changes tab, a source's files, one file's hunks and a file as a
// commit holds it, each read from git when asked (`diff-reads.ts`) and kept
// nowhere. The root (`daemon.ts#Daemon`) builds it once, and passes it by
// name the state it reads that other subjects share and the acts of other
// subjects it calls (`DiffsUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { isAbsolute } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { DiffSource } from "../shared/protocol-diff";
import { type DiffPlace, fileAtCommit, sourceFile, sourceFiles } from "./diff-reads";
import type { Held, RepositoryStore } from "./repositories";

/** The state of the daemon the diffs read that other subjects share, and the acts of other subjects they call, each by name. */
export interface DiffsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

/** The source a client named, as whatever arrived: one of `protocol-diff.ts#DiffSource`'s kinds with the fields that kind has and no other, or null for anything else. */
function sourceOf(value: unknown): DiffSource | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const { kind, commit } = value as { kind?: unknown; commit?: unknown };
  if (kind === "branch" || kind === "staged" || kind === "unstaged") return { kind };
  if (kind === "commit" && typeof commit === "string") return { kind, commit };
  return null;
}

/** Whether a client's path names a place inside a worktree by its path from the worktree's top: no empty path, none from the disk's top, and no empty, `.` or `..` part, so one place has one spelling. */
function insideWorktree(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !isAbsolute(path) && !path.split("/").some((part) => part === "" || part === "." || part === "..");
}

/** What a read is given of a work item. */
function placeOf({ item }: Held): DiffPlace {
  return { worktree: item.worktree, branch: item.branch, baseCommit: item.baseCommit, baseBranch: item.baseBranch };
}

export class DiffsSubject {
  // The reads under way, which the daemon's close waits for, so it leaves no git at work.
  private readonly reading = new Set<Promise<void>>();
  private readonly store: DiffsUses["store"];
  private readonly isClosed: DiffsUses["isClosed"];
  private readonly send: DiffsUses["send"];

  constructor(uses: DiffsUses) {
    this.store = uses.store;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
  }

  /**
   * Answers a client's request with what `read` gives it of the work item the
   * request names, or with an `error` whose sentence is what the read threw.
   * A request that arrives after the daemon's close reads nothing, and an
   * answer read after it is not sent.
   */
  private answer(socket: WebSocket, requestId: number, workItemId: number, read: (held: Held) => Promise<ServerMessage>): void {
    if (this.isClosed()) return;
    const answered = (async () => {
      try {
        const held = this.store.workItem(workItemId);
        if (!held) throw new Error(`no work item ${String(workItemId)}`);
        const message = await read(held);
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
      const source = DiffsSubject.sourceNamed(message.source);
      const { sides, files } = await sourceFiles(placeOf(held), source);
      return { type: "diffFiles", requestId: message.requestId, workItemId: held.item.id, source, sides, files, turn: null };
    });
  }

  /** Sends a client the hunks of one path of a source, read now, at its `readDiffFile`. */
  readDiffFile(socket: WebSocket, message: Extract<ClientMessage, { type: "readDiffFile" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const source = DiffsSubject.sourceNamed(message.source);
      const path = DiffsSubject.pathNamed(message.path);
      return { type: "diffFile", requestId: message.requestId, workItemId: held.item.id, source, path, body: await sourceFile(placeOf(held), source, path) };
    });
  }

  /** Sends a client a file as a commit holds it, at its `readFileAt`. */
  readFileAt(socket: WebSocket, message: Extract<ClientMessage, { type: "readFileAt" }>): void {
    this.answer(socket, message.requestId, message.workItemId, async (held) => {
      const path = DiffsSubject.pathNamed(message.path);
      // The commit is a client's, so it is read as whatever arrived; `diff-reads.ts` refuses a text that is no hash.
      const commit = String(message.commit as unknown);
      return { type: "fileAt", requestId: message.requestId, workItemId: held.item.id, commit, path, ...(await fileAtCommit(held.item.worktree, commit, path)) };
    });
  }

  /** A client's source, read as whatever arrived. It throws the sentence a source that is none of the kinds is refused with. */
  private static sourceNamed(value: unknown): DiffSource {
    const source = sourceOf(value);
    if (source === null) throw new Error(`Owlery reads no source ${JSON.stringify(value)} of a work item's changes.`);
    return source;
  }

  /** A client's path, read as whatever arrived. It throws the sentence a path that is no path inside the worktree is refused with. */
  private static pathNamed(value: unknown): string {
    if (!insideWorktree(value)) throw new Error(`Owlery reads a file only by its path inside the work item's worktree, and \`${String(value)}\` is no such path.`);
    return value;
  }

  /** The end of every read under way, which the daemon's close waits for. */
  close(): Promise<void> {
    return Promise.all([...this.reading]).then(() => undefined);
  }
}
