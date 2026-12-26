// Which heavy decision of a work item's record the person has still to read:
// the one question the daemon asks before a merge the person delegated
// (`daemon/pull-request-watch.ts#unreadBeforeMerge`), as it makes the lists
// (`daemon/heavy-reads.ts#holdShown`), and the notification of that hold
// (`merge-left.ts`). Each asks it of a decision that carries the daemon's mark
// of a read (`Decision.read`), so the merge and what a client says of it
// count the same decisions.
import type { Decision } from "./protocol-decisions";

/** Whether a decision is heavy, stands as made and is not marked read. A decision that carries no mark, as every one a daemon of an earlier build sends, is unread. */
export function heavyUnread({ state, heavy, read }: Pick<Decision, "state" | "heavy" | "read">): boolean {
  return state === "decided" && typeof heavy === "string" && read !== true;
}
