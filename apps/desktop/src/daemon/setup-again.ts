// A run again of a work item's setup, decided from a client's `runSetup` and
// what the daemon holds of the work item: the refusal of a message that names
// no work item or no size, the refusal while the setup runs, and the sentence
// where neither the repository nor the person names a setup. The panes' subject
// (`daemon-panes.ts#PanesSubject.runSetup`) calls them where it checked before
// the decisions stood here, and keeps its turn in the queue of changes, its
// reads of why nothing starts, the copy (`worktree-setup.ts#beginSetup`), the
// pane's start and the messages, in their order. A refusal is thrown as an
// error whose message is the sentence the client is sent.
import type { WorktreeSetup } from "../shared/protocol-work-item";
import { INCLUDE_FILE } from "./included-paths";
import { SETUP_FILE } from "./worktree-setup";

/** The fields of a client's `runSetup` the decision reads, each as the client sent it. */
export interface SetupAgainMessage {
  workItemId?: unknown;
  cols?: unknown;
  rows?: unknown;
}

/** The work item a run again names, or its refusal where the message names no work item or no size of its pane. */
export function setupAgainAsked(message: SetupAgainMessage): number {
  const { workItemId, cols, rows } = message;
  if (typeof workItemId !== "number" || typeof cols !== "number" || typeof rows !== "number") throw new Error("a run of the setup names a work item and the size of its pane");
  return workItemId;
}

/** Refuses a run again while the work item's last setup runs, its `setup` as the store holds it. */
export function checkSetupNotRunning(workItemId: number, earlier: Pick<WorktreeSetup, "state"> | null | undefined): void {
  if (earlier?.state === "running") throw new Error(`The setup of work item ${String(workItemId)} is still running.`);
}

/** The refusal of a run again where the repository's main checkout names no setup now and the person set none for it. */
export function noSetupSays(repository: string): string {
  return `${repository} has no setup: it holds neither ${INCLUDE_FILE} nor ${SETUP_FILE}, and you set none of your own in its settings.`;
}
