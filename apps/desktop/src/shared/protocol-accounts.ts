// The logins of the person's agent that the daemon keeps as accounts,
// with their usage limits and the refresh of their usage, and the account
// a new session takes.
import type { Usage } from "./protocol-ledger";
import type { Repository } from "./protocol-repository";
import type { WorkItem } from "./protocol-work-item";

/** The id of "System default": the login the person's shell gives with nothing passed. It is always an account, has no folder and is never removed. */
export const SYSTEM_DEFAULT_ID = 0;

/** The name of the account `SYSTEM_DEFAULT_ID`. */
export const SYSTEM_DEFAULT_NAME = "System default";

/**
 * One login of the person's agent, kept as the agent's config folder. `folder`
 * is null for System default alone, and `made` says whether Owlery made the
 * folder, and false for a folder the person handed over. `signedIn` and
 * `loginEndsAt` are the agent's last word on the folder's login: whether one
 * stood, and the daemon's clock at which it is expected to end, each null
 * where the agent has said nothing yet, and always for System default, whose
 * login the person keeps in their own terminal.
 */
export interface Account {
  id: number;
  name: string;
  made: boolean;
  folder: string | null;
  signedIn: boolean | null;
  loginEndsAt: number | null;
  /** The last limit value the account's headless sessions handed over, one for each `window`, in the order each window first arrived. The daemon keeps them in its run folder, so they outlive it. */
  limits: AccountLimit[];
  /** The refresh of the account's usage that runs, or how the last one ended, and null where none ran since the daemon started. */
  refresh: AccountRefresh | null;
  /**
   * Whether the latest turn under the account, of a headless session or of
   * a refresh, reported a cost billed to the account's login, so that it
   * runs under an API key: true where that turn's usage was not converted at
   * API prices (`Usage.converted` false), false where it was, and null where
   * no turn under the account reported a usage since the daemon first kept
   * the account. A turn whose usage is null changes nothing. The daemon
   * keeps it in its run folder beside the limit values, which it keeps
   * whatever this says. A daemon of an earlier build sends no such field,
   * and a client reads its absence as null.
   */
  keyed?: boolean | null;
  /**
   * The real path of the folder the account's agent keeps its conversations
   * in, which the daemon asks of the adapter and reads each time it sends the
   * accounts, and it sends them again where the adapter's lookup, which
   * finds System default's folder, changed System default's value. Null
   * where the account's folder holds none and, for System default, while
   * the adapter has found no folder. Two accounts whose values
   * are one and not null keep the same conversations, so a pane's account
   * changes from one to the other (`changeAccount`). The window compares the
   * values and reads nothing at the path. The value can be old by the time a
   * change is asked, and the daemon's own reading at the request decides. A
   * daemon of an earlier build sends no such field, and a client reads its
   * absence as null.
   */
  conversations?: string | null;
  /**
   * When each window of `limits` would reach its limit at the rate its share
   * rose since the window's last reset, one item for each window that has a
   * forecast, in the order `limits` lists the windows. The daemon reads them
   * from the values it keeps of each window's period each time it sends the
   * accounts. A daemon of an earlier build sends no such field, and a client
   * reads its absence as an empty list.
   */
  forecasts?: WindowForecast[];
}

/**
 * When a window of an account's usage limit would reach its limit, at the
 * rate its share rose between the first value of the window's period and
 * the newest. `window` is the window's name as a value names it. `from` is
 * the first value's arrival and `at` the newest value's, on the daemon's
 * clock. `used` is the newest value's share, from 0 to 1. `perHour` is the
 * rise of the share for each hour between the two, which may be 0 or below.
 * `reachesAt` is the daemon's clock at which the share reaches 1 at that
 * rate from the newest value, null where `perHour` is 0 or below, and `at`
 * itself where `used` is 1. `resetsAt` is the newest value's reset time. An
 * item stands whatever `reachesAt` is, so a reader tells a window that would
 * not reach its limit before its reset from one with too few values to say.
 * A reader takes an item only while `resetsAt` is later than its clock.
 */
export interface WindowForecast {
  window: string | null;
  from: number;
  at: number;
  used: number;
  perHour: number;
  reachesAt: number | null;
  resetsAt: number;
}

/**
 * What a session's agent last said of its account's usage limit, each value
 * null where the agent gave none: whether the limit is far, near or
 * reached, the part of it used as a fraction from 0 to 1, the daemon's clock
 * at which it resets, the limit's name where the agent names one, and the
 * daemon's clock at the value's arrival.
 */
export interface AccountLimit {
  status: "ok" | "near" | "reached" | null;
  used: number | null;
  resetsAt: number | null;
  window: string | null;
  at: number;
}

/** A limit's name as the agent names it, in words where Owlery knows the name, and as the agent wrote it otherwise: the usage panel's name of a window, and the one the daemon's hold on a chain names (`daemon/usage-hold.ts`). */
export function windowWords(window: string | null): string {
  if (window === null) return "Usage limit";
  return { five_hour: "5-hour limit", seven_day: "Weekly limit", seven_day_opus: "Weekly Opus limit", seven_day_sonnet: "Weekly Sonnet limit" }[window] ?? window;
}

/** A share as the usage meter, the usage panel and the daemon's hold on a chain write it: `57%`. */
export function shareWords(used: number): string {
  return `${String(Math.round(used * 100))}%`;
}

/** Two digits of a clock's hour, minute, month or day. */
function twoDigits(part: number): string {
  return String(part).padStart(2, "0");
}

/** The daemon's clock `at` as a sentence says when something happens, which the daemon's hold on a chain and the usage panel's forecast both write, by the machine's own time: `at 14:30` on the day of `now`, and `at 14:30 on 2026-12-18` on another day. */
export function timeWords(at: number, now: number): string {
  const when = new Date(at);
  const today = new Date(now);
  const clock = `at ${twoDigits(when.getHours())}:${twoDigits(when.getMinutes())}`;
  const sameDay = when.getFullYear() === today.getFullYear() && when.getMonth() === today.getMonth() && when.getDate() === today.getDate();
  return sameDay ? clock : `${clock} on ${String(when.getFullYear())}-${twoDigits(when.getMonth() + 1)}-${twoDigits(when.getDate())}`;
}

/** A refresh of an account's usage: running since the daemon's clock `startedAt`, or ended at `at`, with how many limit values its session handed over, what its turn reported it used, and why it failed, or null where it gave its result. */
export type AccountRefresh = { state: "running"; startedAt: number } | { state: "ended"; at: number; handed: number; usage: Usage | null; error: string | null };

/**
 * The account a new session of a work item takes: the session's own where
 * one is given, then the work item's, then its repository's, then the
 * default, whichever is first set. The daemon resolves it at each launch.
 */
export function accountFor(own: number | null, workItem: Pick<WorkItem, "accountId">, repository: Pick<Repository, "accountId">, defaultId: number): number {
  return own ?? workItem.accountId ?? repository.accountId ?? defaultId;
}
