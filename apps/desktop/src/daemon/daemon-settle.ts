// The daemon's handling of a repository's settle (issue #139): the plan of the
// commit that removes each work item's directory Owlery's settle reader does
// not keep, answered at once, and that commit at the person's confirmation,
// which waits in the queue of the main checkout's changes behind the
// creations, the renames of a branch and the deletes. The plan and the commit
// are `settle-removal.ts`'s; the commit runs under the bounds of every commit
// the daemon makes, so the daemon's close ends one still running.
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { CommitBounds } from "./bounded-git";
import type { QueueChange } from "./change-queue";
import type { RepositoryStore } from "./repositories";
import { planSettle, settleRecords } from "./settle-removal";

/** The state of the daemon the settle reads, and the acts of other subjects it calls, each by name. */
export interface SettleUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Queues a step behind the creations, the renames of a branch and the deletes, which change the main checkout too. */
  queueChange: QueueChange;
  /** The bounds of every commit the daemon makes: its limit, and the signal its close fires. */
  commitBounds: () => CommitBounds;
}

/** The handlers of a repository's settle. */
export class SettleSubject {
  constructor(private readonly uses: SettleUses) {}

  /** Answers a client's `planSettle` with the plan of the repository's settle. A plan writes nothing, so it is answered while a creation or a delete is under way. */
  planSettle(socket: WebSocket, message: Extract<ClientMessage, { type: "planSettle" }>): void {
    const plan = async (): Promise<void> => {
      try {
        const folder = this.folderOf(message.id);
        this.uses.send(socket, { type: "settlePlan", requestId: message.requestId, id: message.id, plan: await planSettle(folder) });
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void plan();
  }

  /** Makes the settle's commit at a client's `settleRecords`, after the person read its plan, and answers with `done`. It waits behind the creations, the renames of a branch and the deletes, and behind another settle's commit. */
  settleRecords(socket: WebSocket, message: Extract<ClientMessage, { type: "settleRecords" }>): void {
    const settle = async (): Promise<void> => {
      try {
        const folder = this.folderOf(message.id);
        if (typeof message.stamp !== "string") throw new Error("a settle carries the stamp of the plan the person read");
        await settleRecords(folder, message.stamp, this.uses.commitBounds());
        this.uses.send(socket, { type: "done", requestId: message.requestId });
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void this.uses.queueChange({ repository: message.id }, settle);
  }

  private folderOf(id: number): string {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    return repository.folder;
  }
}
