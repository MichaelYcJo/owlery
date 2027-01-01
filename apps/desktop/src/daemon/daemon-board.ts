// The daemon's subject of the board (#1004, `frame/design.md` of #724, S34):
// the turn of the paths it draws. A board shows a milestone of 30 work items
// and more at once, and each path is read from git at its ask, so the daemon
// reads `BOARD_READS_AT_ONCE` of them at a time over every window, in the
// order they were asked for. It keeps no path once it answered. A read whose
// window has gone is not begun, and the daemon's close ends the socket of each
// window before anything else can run, so none begins after it.
// The reads of the strip of an open work item (`readPath`) wait for no board,
// and no board waits for them.
import type { WebSocket } from "ws";
import type { ClientMessage } from "../shared/protocol";

/** How many work items the daemon reads at a time for the boards of its windows. */
export const BOARD_READS_AT_ONCE = 2;

type Asked = Extract<ClientMessage, { type: "readBoardPath" }>;

export interface BoardUses {
  /** Reads a work item's path, answers the client and settles, whether it was read or refused (`daemon-reads.ts#ReadsSubject.readPath`). */
  readPath: (socket: WebSocket, message: Pick<Asked, "requestId" | "workItemId">) => Promise<void>;
}

export class BoardSubject {
  private underWay = 0;
  private readonly waiting: { socket: WebSocket; message: Asked }[] = [];

  constructor(private readonly uses: BoardUses) {}

  /** Answers a client's `readBoardPath` as a `readPath` is answered, once its turn comes. */
  readBoardPath(socket: WebSocket, message: Asked): void {
    this.waiting.push({ socket, message });
    this.next();
  }

  private next(): void {
    while (this.underWay < BOARD_READS_AT_ONCE) {
      const due = this.waiting.shift();
      if (due === undefined) return;
      if (due.socket.readyState !== due.socket.OPEN) continue;
      this.underWay += 1;
      void this.uses.readPath(due.socket, due.message).finally(() => {
        this.underWay -= 1;
        this.next();
      });
    }
  }
}
