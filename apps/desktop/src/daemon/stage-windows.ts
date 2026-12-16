// A stage's usage windows: how far each usage window of the stage's account
// rose while the stage ran, judged from the limit values the stage's own
// session handed over (docs/architecture.md, "Reading usage limits"). The
// role sessions keep each value a session hands over
// (`daemon-role-sessions.ts`), and the session's entry of the ledger carries
// what this judges when the session ends.
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { RoleEvent } from "./adapters/adapter";

/** One limit value a session handed over: the window's name, the used share and the reset time, as the adapter's `limit` event gives them. */
export type LimitValue = Pick<Extract<RoleEvent, { type: "limit" }>, "window" | "used" | "resetsAt">;

/** One window of a stage's entry (`protocol-ledger.ts#LedgerEntry.windows`). */
export type StageWindow = NonNullable<LedgerEntry["windows"]>[number];

/**
 * The windows of a stage whose session handed over `values`, in the order
 * they arrived: one for each window that a value with a used share and a
 * reset time named, in the order each window's first such value arrived,
 * with the used share of that first value as `from`, the used share of its
 * last as `to`, and the reset time both give. A value whose used share or
 * reset time is null is not used. A window whose first and last such values
 * give different reset times reset during the stage, and one whose last
 * share is below its first did not fill as a window does, so neither has an
 * item. Null where no window has one, so a list is never empty.
 */
export function stageWindows(values: readonly LimitValue[]): LedgerEntry["windows"] {
  // The first and the last usable value of each window, by its name, in the order each window's first such value arrived.
  const ends = new Map<string | null, { first: { used: number; resetsAt: number }; last: { used: number; resetsAt: number } }>();
  for (const { window, used, resetsAt } of values) {
    if (used === null || resetsAt === null) continue;
    const value = { used, resetsAt };
    const held = ends.get(window);
    if (held === undefined) ends.set(window, { first: value, last: value });
    else held.last = value;
  }
  const windows: StageWindow[] = [];
  for (const [window, { first, last }] of ends) {
    if (first.resetsAt !== last.resetsAt || last.used < first.used) continue;
    windows.push({ window, from: first.used, to: last.used, resetsAt: first.resetsAt });
  }
  return windows.length > 0 ? windows : null;
}
