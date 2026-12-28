// The hold on a work item's chain near its account's usage limit, apart
// from the page that draws it: whether the place at a view's foot stands and
// what it says, what the dialog of "Start now" says, the share the daemon
// holds runs at, and the accounts whose fullest window stands under that
// share, each of which leads to the work item's account dialog. The daemon
// words the chain's sentence (`daemon/usage-hold.ts`), so the window shows
// it as it is. Like every module of this folder, it draws nothing.
import { accountFor, type AccountLimit, shareWords, windowWords } from "../../shared/protocol-accounts";
import { USAGE_HOLD_DEFAULT } from "../../shared/machine";
import type { Machine } from "../../shared/protocol-machine";
import type { Repository } from "../../shared/protocol-repository";
import type { WorkItem } from "../../shared/protocol-work-item";
import { chainOf, endingMerge } from "../../shared/work-item-reads";
import type { HeldAccounts } from "./accounts";
import { fullestLimit } from "./usage";

/** The words of the place's button and of the dialog's main button. */
export const START_NOW = "Start now";

/** What the place's button says to a pointer. */
export const START_NOW_TITLE = "Start the chain before its account's usage limit resets";

/** The dialog's heading. */
export const HOLD_DIALOG_HEAD = "Start before the reset?";

/** What the dialog says of a start before the reset, after the chain's sentence: what happens where a stage reaches the limit. */
export const PAST_HOLD_SAYS = "A stage that reaches the limit ends. The chain then waits for the reset, and goes on from its last finished stage.";

/** The place at a view's foot while the work item's chain rests on its account's usage limit (`Chain.waits` `usage`): the chain's sentence, which names the account, the window, its share and when it resets. Null for every other chain, for a work item with none, for one whose pull request merged, whose start is refused (`work-item-reads.ts#endingMerge`), and against a daemon of an earlier build, which sends no such rest, so the place is not drawn. */
export function usageHoldPlace(workItem: WorkItem): { says: string } | null {
  const chain = chainOf(workItem);
  return chain?.state === "rested" && chain.waits === "usage" && endingMerge(workItem) === null ? { says: chain.says } : null;
}

/** The share of a window, as a whole percent, at which the daemon holds a chain's next stage: the one the person set, else the daemon's proposal, and `USAGE_HOLD_DEFAULT` against a daemon that sends no `machine` or no `usageHold`. */
export function usageThreshold(machine: Machine | null): number {
  const hold = machine?.usageHold;
  return hold === undefined ? USAGE_HOLD_DEFAULT : (hold.set ?? hold.proposed);
}

/** Whether a value whose reset time has not passed at `now` names its limit reached. */
function reachedNow(limit: AccountLimit, now: number): boolean {
  return limit.status === "reached" && limit.resetsAt !== null && limit.resetsAt > now;
}

/** One account the dialog lists as having room: its id, its name, and its fullest window with its share, as in "Weekly limit at 40%". */
export interface RoomAccount {
  id: number;
  name: string;
  fullest: string;
}

/**
 * The accounts with room under the share `threshold`, a whole percent, at
 * `now`, in the order the daemon keeps them, leaving out `heldOn`, the
 * account the chain is held on: each whose fullest window that has not
 * reset stands under the threshold (`usage.ts#fullestLimit`), and none of
 * whose windows that has not reset names its limit reached. An account with
 * no such window is left out, since no value says it has room. None where
 * the window holds no accounts, and where the agent hands over no values.
 */
export function roomAccounts(held: HeldAccounts | null, heldOn: number, threshold: number, now: number): RoomAccount[] {
  if (held === null || held.handsLimits === false) return [];
  return held.accounts.flatMap((account) => {
    const fullest = fullestLimit(account.limits, now);
    if (account.id === heldOn || fullest === null || fullest.used === null || fullest.used >= threshold / 100) return [];
    if (account.limits.some((limit) => reachedNow(limit, now))) return [];
    return [{ id: account.id, name: account.name, fullest: `${windowWords(fullest.window)} at ${shareWords(fullest.used)}` }];
  });
}

/** What the dialog of "Start now" shows: its heading, the chain's sentence, what a start before the reset does, and the accounts with room. */
export interface UsageHoldDialog {
  head: string;
  says: string;
  past: string;
  room: RoomAccount[];
}

/**
 * What the dialog of "Start now" shows for a work item whose chain rests on
 * its account's usage limit, or null for one whose chain does not. The
 * account the chain is held on is the one its sessions take where they
 * name none of their own (`accountFor`), so the accounts with room leave it
 * out (`roomAccounts`), under the share the daemon holds runs at
 * (`usageThreshold`).
 */
export function usageHoldDialog(workItem: WorkItem, repository: Pick<Repository, "accountId"> | undefined, held: HeldAccounts | null, machine: Machine | null, now: number): UsageHoldDialog | null {
  const place = usageHoldPlace(workItem);
  if (place === null) return null;
  const heldOn = held === null ? -1 : accountFor(null, workItem, { accountId: repository?.accountId ?? null }, held.defaultId);
  return { head: HOLD_DIALOG_HEAD, says: place.says, past: PAST_HOLD_SAYS, room: roomAccounts(held, heldOn, usageThreshold(machine), now) };
}
