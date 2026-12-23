// The budgets in the daemon: the person's budgets of each stage and of each
// work item, which the daemon keeps in its run folder (`budgets.ts`), the
// client's `setBudgets` that replaces them, and the `budgets` message and the
// lists every client is sent at each change. Which budget holds a session is
// another subject's (`budget-hold.ts`), and which a work item is expected to
// pass another's (`daemon-expected-spend.ts`).
import type { WebSocket } from "ws";
import { type Budgets, askedBudgets } from "../shared/budgets";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { BudgetsStore } from "./budgets";

/** The options of the daemon the budgets read, each as `daemon.ts#DaemonOptions` states it. */
export interface BudgetsOptions {
  runDir?: string;
  now?: () => number;
}

/** The acts of other subjects the budgets call, by name. */
export interface BudgetsUses {
  send: (socket: WebSocket, message: ServerMessage) => void;
  broadcast: (message: ServerMessage) => void;
  /** Sends every client the lists, whose work items carry the budgets each is expected to pass (`daemon-expected-spend.ts`). */
  broadcastInbox: () => void;
}

export class BudgetsSubject {
  /** The person's budgets, which a launch reads. */
  readonly store: BudgetsStore;
  private readonly send: BudgetsUses["send"];
  private readonly broadcast: BudgetsUses["broadcast"];
  private readonly broadcastInbox: BudgetsUses["broadcastInbox"];

  constructor(options: BudgetsOptions, uses: BudgetsUses) {
    this.store = new BudgetsStore(options.runDir, options.now);
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.broadcastInbox = uses.broadcastInbox;
  }

  /** The budgets as a client is sent them, in `ready` and in each `budgets` message. */
  budgetsNow(): Budgets {
    return this.store.get();
  }

  /** Replaces every budget at a client's `setBudgets` (`shared/budgets.ts#askedBudgets`), answers it with `done` or with the sentence that refuses it, and sends every client the budgets, then the lists, since what a work item is expected to pass follows the budgets. A refusal keeps nothing of the request. */
  setBudgets(socket: WebSocket, message: Extract<ClientMessage, { type: "setBudgets" }>): void {
    // Every value is read before any is taken, so a refusal changes nothing.
    const asked = askedBudgets(message.budgets);
    if ("refused" in asked) {
      this.send(socket, { type: "error", requestId: message.requestId, message: asked.refused });
      return;
    }
    try {
      this.store.set(asked.budgets);
    } catch (error) {
      // The budgets are held in memory whether or not they were written, so the request is carried out.
      console.error(`The budgets were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.send(socket, { type: "done", requestId: message.requestId });
    this.broadcast({ type: "budgets", budgets: this.budgetsNow() });
    this.broadcastInbox();
  }
}
