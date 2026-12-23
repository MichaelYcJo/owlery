// The unsaved edits, one subject of the daemon: a client's hand-over of a
// work item's unsaved edit of a file, its word that the edit is gone and its
// read of the edit, kept in the store of the run folder
// (`unsaved-edits.ts`), the path of each work item's edit that the lists
// carry, and the edit let go with a work item that is archived or deleted.
// The daemon keeps one edit for a work item, the one it took last, whichever
// client handed it over. Each message is answered as it arrives, since the
// store writes and removes its files before it holds the change, so an
// answer sent says what the run folder holds. The root (`daemon.ts#Daemon`)
// builds it once, and passes it by name the state it reads that other
// subjects share and the acts of other subjects it calls
// (`UnsavedEditsUses`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { pathNamed } from "./diff-request";
import { DIFF_FILE_BYTES } from "./diff-reads";
import type { Held, RepositoryStore } from "./repositories";
import type { SetAside } from "./state-file";
import type { UnsavedEditStore } from "./unsaved-edits";

/** The state of the daemon the unsaved edits read that other subjects share, and the acts of other subjects they call, each by name. */
export interface UnsavedEditsUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem" | "listAwaited" | "awaitedAt" | "passOver">;
  /** The store of the unsaved edits. */
  edits: UnsavedEditStore;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after a change of the path of a work item's edit. */
  broadcastInbox: () => void;
}

/** What a refusal of a hand-over opens with. */
const NOT_KEPT = "Owlery kept no copy of the unsaved edit";

/** The sentence a hand-over of an archived work item's edit is refused with. */
export const ARCHIVED_SAYS = `${NOT_KEPT}: the work item is archived.`;

/** The sentence a hand-over that carries no text is refused with. */
export const NO_TEXT = `${NOT_KEPT}: the request carries no text.`;

/** The sentence a hand-over that names no read is refused with. */
export const NO_READ = `${NOT_KEPT}: the request names no read the edit started from.`;

/** The sentence a hand-over of a text of `bytes` bytes once encoded, past `DIFF_FILE_BYTES`, is refused with. */
export function tooLargeSays(bytes: number): string {
  return `${NOT_KEPT}: the text holds ${String(bytes)} bytes, more than the ${String(DIFF_FILE_BYTES)} Owlery keeps.`;
}

/** The sentence a hand-over whose write failed is refused with, with what refused the write. */
export function notWrittenSays(why: string): string {
  return `${NOT_KEPT}: Owlery could not write it: ${why}.`;
}

/** The text that says `count` unsaved edits wait for a list of repositories the daemon could not read, where that list stands, `at`, or null where the folder could not be listed, and what ends the wait. */
export function waitingSays(count: number, at: string | null): string {
  const [edits, shows] = count === 1 ? ["1 unsaved edit of a work item", "It shows"] : [`${String(count)} unsaved edits of work items`, "Each shows"];
  const stands = at !== null ? "may stand in its folder, which it could not list" : `stands at ${at}`;
  return `Owlery keeps ${edits} not in its list, because a list of repositories it could not read ${stands}. ${shows} again once Owlery reads a list that holds its work item. At its first start with no unread list in that folder, Owlery removes the unsaved edits of the work items it does not list.`;
}

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class UnsavedEditsSubject {
  private readonly uses: UnsavedEditsUses;

  // What a person reads of the edits whose work items the store does not list and that stay (`waiting`).
  private readonly waits: string | null;

  /**
   * Lets go, as the daemon starts, each edit whose work item the store lists
   * archived or, with no unread list of repositories in the run folder
   * (`repositories.ts#RepositoryStore.listAwaited`), lists no more, since a
   * delete or an archive the daemon's end cut left it. With such a list, a
   * work item the store does not list may come back with it, so its edit
   * stays in its file, no work item made later takes its id, and
   * `waiting` says it.
   */
  constructor(uses: UnsavedEditsUses) {
    this.uses = uses;
    const waiting: number[] = [];
    for (const id of uses.edits.workItemIds()) {
      const held = uses.store.workItem(id);
      if (held === undefined && uses.store.listAwaited()) waiting.push(id);
      else if (held === undefined || held.item.archivedAt !== null) this.letGo([id]);
    }
    uses.store.passOver(waiting);
    this.waits = waiting.length === 0 ? null : waitingSays(waiting.length, uses.store.awaitedAt());
    if (this.waits !== null) console.error(this.waits);
  }

  /** What a person reads, at each start, of the unsaved edits that wait for a list of repositories the daemon could not read, or null where none waits. */
  waiting(): { says: string } | null {
    return this.waits === null ? null : { says: this.waits };
  }

  /** What became of each file of an unsaved edit that the store could not read at the daemon's start (`unsaved-edits.ts#UnsavedEditStore.setAside`). */
  setAside(): readonly SetAside[] {
    return this.uses.edits.setAside();
  }

  /**
   * Answers a client's request with what `act` gives it, or with an `error`
   * whose sentence is what `act` threw, for a work item the store lists. A
   * request that arrives after the daemon's close does nothing, and an
   * answer made after it is not sent.
   */
  private answer(socket: WebSocket, requestId: number, workItemId: number, act: (held: Held) => ServerMessage): void {
    if (this.uses.isClosed()) return;
    let message: ServerMessage;
    try {
      const held = this.uses.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      message = act(held);
    } catch (error) {
      message = { type: "error", requestId, message: wordsOf(error) };
    }
    if (!this.uses.isClosed()) this.uses.send(socket, message);
  }

  /** Keeps a work item's unsaved edit at a client's `keepUnsavedEdit`, in place of the one kept before, and answers once its file is written, after the lists where the path of the work item's edit changed. */
  keepUnsavedEdit(socket: WebSocket, message: Extract<ClientMessage, { type: "keepUnsavedEdit" }>): void {
    this.answer(socket, message.requestId, message.workItemId, ({ item }) => {
      if (item.archivedAt !== null) throw new Error(ARCHIVED_SAYS);
      const path = pathNamed(message.path);
      const { text, read } = message as { text: unknown; read: unknown };
      if (typeof text !== "string") throw new Error(NO_TEXT);
      if (typeof read !== "string") throw new Error(NO_READ);
      const bytes = Buffer.byteLength(text, "utf8");
      if (bytes > DIFF_FILE_BYTES) throw new Error(tooLargeSays(bytes));
      const before = this.uses.edits.pathOf(item.id);
      try {
        this.uses.edits.keep(item.id, { path, text, read });
      } catch (error) {
        throw new Error(notWrittenSays(wordsOf(error)));
      }
      if (before !== path) this.uses.broadcastInbox();
      return { type: "unsavedEditKept", requestId: message.requestId, workItemId: item.id };
    });
  }

  /** Lets go a work item's unsaved edit at a client's `dropUnsavedEdit`, and answers after the lists where it kept one, and where it kept none too. */
  dropUnsavedEdit(socket: WebSocket, message: Extract<ClientMessage, { type: "dropUnsavedEdit" }>): void {
    this.answer(socket, message.requestId, message.workItemId, ({ item }) => {
      if (this.uses.edits.drop(item.id)) this.uses.broadcastInbox();
      return { type: "unsavedEditDropped", requestId: message.requestId, workItemId: item.id };
    });
  }

  /** Sends a client the unsaved edit the daemon keeps for a work item, or null, at its `readUnsavedEdit`. */
  readUnsavedEdit(socket: WebSocket, message: Extract<ClientMessage, { type: "readUnsavedEdit" }>): void {
    this.answer(socket, message.requestId, message.workItemId, ({ item }) => ({ type: "unsavedEdit", requestId: message.requestId, workItemId: item.id, edit: this.uses.edits.get(item.id) }));
  }

  /** The path of the file whose unsaved edit the daemon keeps for the work item, as the lists carry it, or null. */
  pathOf(workItemId: number): string | null {
    return this.uses.edits.pathOf(workItemId);
  }

  /** Lets go the edits of the work items given, as an archive and a delete do, and sends no lists: the caller sends them once its act is done. A file that cannot be removed is named in the log, and its edit stays. */
  letGo(workItemIds: Iterable<number>): void {
    for (const id of workItemIds) {
      try {
        this.uses.edits.drop(id);
      } catch (error) {
        console.error(`Owlery could not let go the unsaved edit of work item ${String(id)}: ${wordsOf(error)}`);
      }
    }
  }
}
