// What the usage meter in the sidebar's foot and its panel say, apart from
// the page that draws them: the account in front, the fullest window of an
// account, the meter's share and words, and each account's block of the
// panel, with its windows, how old its values are, what runs under it and
// whether "Refresh usage" stands. The words of a value's status and of a
// refresh are this module's alone, since the Accounts dialog keeps the logins
// alone. A window's name and a share are `shared/protocol-accounts.ts`'s,
// since the daemon's hold on a chain names them as the panel does. Like every
// module of this folder, it draws nothing.
import { guessWords } from "../../shared/guessed-cost";
import { costWords } from "../../shared/inspection-sheet";
import { type Account, accountFor, type AccountLimit, type AccountRefresh, shareWords, timeWords, type WindowForecast, windowWords } from "../../shared/protocol-accounts";
import type { Repository } from "../../shared/protocol-repository";
import type { HeadlessInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import type { HeldAccounts } from "./accounts";
import { ageOf } from "./words";

/** What the panel says beside "Refresh usage", before the press. */
export const REFRESH_SAYS = "A refresh starts one short Claude Code session under the account, and uses a little of its limit.";

/** What an account's block says where no session under it has handed over a value that holds a share or a status. */
export const NO_VALUE_SAYS = "No session under it has handed over a usage value.";

/** What an account's block says where the latest turn under it reported a cost billed to its login (`Account.keyed`). */
export const KEYED_SAYS = "It runs under an API key, which has no usage limit to show.";

/** What every account's block says where the role adapter does not declare that its sessions hand over limit values. */
export const NOT_HANDED_SAYS = "The agent hands over no usage value.";

/** Whether a headless session runs for whoever would end it, or names the account it runs under: one that works, and one that waits for the machine, which starts once a place frees. */
export function headlessRuns(session: HeadlessInfo): boolean {
  return session.state === "working" || session.state === "queued";
}

/** A limit's status in words. */
function statusWords(status: NonNullable<AccountLimit["status"]>): string {
  return { ok: "within the limit", near: "near the limit", reached: "the limit is reached" }[status];
}

/** Whether a value's reset time has passed by `now`, the window's clock, so the window has reset since the value arrived. A value with no reset time has not. */
function hasReset(limit: AccountLimit, now: number): boolean {
  return limit.resetsAt !== null && limit.resetsAt <= now;
}

/** An account's last refresh in words, `now` being the window's clock: that it runs, or how it ended, whether Claude Code handed over a value, and the cost its turn reported, with that it is a guess where it is one. Nothing where none ran. */
function refreshWords(refresh: AccountRefresh | null, now: number): string | null {
  if (refresh === null) return null;
  if (refresh.state === "running") return "Refreshing the usage…";
  const guess = refresh.usage === null ? null : guessWords([refresh.usage], costWords);
  const cost = refresh.usage === null || refresh.usage.costUsd === null ? "It reported no cost." : `It cost ${costWords(refresh.usage.costUsd)}${refresh.usage.converted ? ", converted at API prices and not charged" : ""}${guess === null ? "" : ` ${guess}`}.`;
  if (refresh.error !== null) return `The refresh ${ageOf(refresh.at, now)} ago failed: ${refresh.error} ${cost}`;
  return refresh.handed === 0 ? `The refresh ${ageOf(refresh.at, now)} ago ended, and Claude Code handed over no usage value. ${cost}` : `Refreshed ${ageOf(refresh.at, now)} ago. ${cost}`;
}

/** Whether a live pane of `sessions` or a session of `headless` that works or waits for the machine runs under the account `id`. A pane launched under no account runs under none. */
function runsUnder(id: number, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[]): boolean {
  return sessions.some((session) => session.alive && session.accountId === id) || headless.some((session) => headlessRuns(session) && session.accountId === id);
}

/** Whether "Refresh usage" stands for `account`: where the daemon refreshes usage, no refresh of the account runs, and nothing of `sessions` and `headless` runs under it, since a session hands over its values itself once it runs. */
function offersRefresh(held: HeldAccounts, account: Account, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[]): boolean {
  return held.refreshesUsage === true && account.refresh?.state !== "running" && !runsUnder(account.id, sessions, headless);
}

/**
 * The id of the account in front: the account the pane in front names, where
 * a work item's view is on screen and that pane names one; else that work
 * item's account, as `accountFor` gives it; else the default. `view` is
 * null on every screen with no work item's view, and its `pane` is nothing
 * where a place that is no pane is in front or no pane is. An account the
 * window no longer holds is passed over for the next.
 */
export function frontAccount(held: HeldAccounts, view: { workItem: WorkItem; repository: Repository | undefined; pane: SessionInfo | undefined } | null): number {
  const holds = (id: number | null | undefined): id is number => id !== null && id !== undefined && held.accounts.some((account) => account.id === id);
  if (view === null) return held.defaultId;
  const named = view.pane?.accountId;
  if (holds(named)) return named;
  const given = accountFor(null, view.workItem, { accountId: view.repository?.accountId ?? null }, held.defaultId);
  return holds(given) ? given : held.defaultId;
}

/** The fullest window of an account's values, `now` being the window's clock: the value with the largest share among those whose reset time has not passed, the first in the account's order where two are equal, and none where no such value holds a share. */
export function fullestLimit(limits: readonly AccountLimit[], now: number): AccountLimit | null {
  let fullest: AccountLimit | null = null;
  for (const limit of limits) {
    if (limit.used === null || hasReset(limit, now)) continue;
    if (fullest === null || limit.used > (fullest.used ?? 0)) fullest = limit;
  }
  return fullest;
}

/** Whether a value holds a share or a status, so its window is shown. One that holds neither says nothing of the window. */
function holdsValue(limit: AccountLimit): boolean {
  return limit.used !== null || limit.status !== null;
}

/** Why an account shows no number, where it shows none for a reason of its own: the agent hands over none, or the account runs under an API key. Nothing where its values decide. */
function noNumber(held: HeldAccounts, account: Account): string | null {
  if (held.handsLimits === false) return NOT_HANDED_SAYS;
  if (account.keyed === true) return KEYED_SAYS;
  return null;
}

/** The usage meter: the share of the fullest window of the account in front and its status, each null where no share is shown, and its tooltip, which is also its name to a screen reader. */
export interface Meter {
  share: number | null;
  status: AccountLimit["status"];
  says: string;
}

/**
 * The usage meter of the account `front`, `now` being the window's clock:
 * the fullest window's share and status, with a tooltip that names the
 * account, the window and how old the value is; or no share, with a tooltip
 * that says why no number stands. None against a daemon that keeps no
 * accounts, and none for an account the window does not hold.
 */
export function usageMeter(held: HeldAccounts | null, front: number, now: number): Meter | null {
  const account = held?.accounts.find((kept) => kept.id === front);
  if (held === null || account === undefined) return null;
  const none = (why: string): Meter => ({ share: null, status: null, says: `Usage of ${account.name}: ${why}` });
  const reason = noNumber(held, account);
  if (reason !== null) return none(reason);
  const fullest = fullestLimit(account.limits, now);
  if (fullest === null || fullest.used === null) return none(account.limits.some(holdsValue) ? "Its values show no share of a window that has not reset." : NO_VALUE_SAYS);
  return { share: fullest.used, status: fullest.status, says: `Usage of ${account.name}: ${windowWords(fullest.window)}, ${shareWords(fullest.used)} used, as of ${ageOf(fullest.at, now)} ago` };
}

/** A window's row of an account's block: its name, its share and status where a track is drawn, and its words: the time until it resets or that it has reset, when it would reach its limit where its forecast says, its status where it holds no share, and its own age where its value is older than the account's newest. */
export interface UsageWindow {
  name: string;
  share: number | null;
  status: AccountLimit["status"];
  says: string;
}

/** One account's block of the usage panel. */
export interface UsageBlock {
  id: number;
  name: string;
  /** Whether it is the account in front, which the panel marks "In front" and lists first. */
  inFront: boolean;
  /** How old its newest value is, or nothing where it shows no window. */
  age: string | null;
  /** The sentence that stands in place of its windows, where it shows none: the agent hands over no value, it runs under an API key, or no session under it handed one over. */
  says: string | null;
  windows: UsageWindow[];
  /** What runs under it, counted, or nothing where nothing does. */
  runs: string | null;
  /** The work items of what runs under it, each once, in the order they were met, each a button that opens its view. */
  workItems: { id: number; title: string }[];
  /** Its last refresh in words, or nothing where none ran. */
  refreshed: string | null;
  offersRefresh: boolean;
}

/**
 * What a window's row says of its forecast, `now` being the window's clock:
 * the time the window would reach its limit at the rate of its values, or
 * would have reached it where that time has passed, with the time of the
 * first value the rate was read from. Nothing where the window has no
 * forecast or none with a time, where that time falls at or after the
 * window's reset, where the window has reset, or where it is at its limit.
 */
function forecastWords(limit: AccountLimit, forecasts: readonly WindowForecast[], now: number): string | null {
  const forecast = forecasts.find((item) => item.window === limit.window);
  if (forecast === undefined || forecast.reachesAt === null || forecast.reachesAt >= forecast.resetsAt) return null;
  if (hasReset(limit, now) || forecast.resetsAt <= now || forecast.used >= 1 || limit.status === "reached") return null;
  return `${forecast.reachesAt <= now ? "would have reached" : "would reach"} its limit ${timeWords(forecast.reachesAt, now)} by the rate since the value ${timeWords(forecast.from, now)}`;
}

/** An account's windows as its block draws them, `now` being the window's clock, with the time its newest value arrived and the account's forecasts. */
function windowRows(limits: readonly AccountLimit[], forecasts: readonly WindowForecast[], now: number): UsageWindow[] {
  const newest = Math.max(...limits.map((limit) => limit.at));
  return limits.map((limit) => {
    const reset = hasReset(limit, now);
    const forecast = forecastWords(limit, forecasts, now);
    const said = [
      ...(reset ? ["has reset since this value arrived"] : limit.resetsAt === null ? [] : [`resets in ${ageOf(now, limit.resetsAt)}`]),
      ...(forecast === null ? [] : [forecast]),
      ...(!reset && limit.used === null && limit.status !== null ? [statusWords(limit.status)] : []),
      ...(limit.at < newest ? [`as of ${ageOf(limit.at, now)} ago`] : []),
    ];
    return { name: windowWords(limit.window), share: reset ? null : limit.used, status: reset ? null : limit.status, says: said.join(", ") };
  });
}

/** What runs under an account in words: its live panes and its headless sessions that work or wait for the machine, counted, or nothing where none runs. */
function runsWords(panes: number, sessions: number): string | null {
  const parts = [...(panes === 0 ? [] : [`${String(panes)} ${panes === 1 ? "pane" : "panes"}`]), ...(sessions === 0 ? [] : [`${String(sessions)} headless ${sessions === 1 ? "session" : "sessions"}`])];
  if (parts.length === 0) return null;
  return `${parts.join(" and ")} ${panes + sessions === 1 ? "runs" : "run"} under it`;
}

/**
 * The blocks of the usage panel, `front` being the account in front and
 * `now` the window's clock: the account in front first, then each other in
 * the daemon's order. Each says how old its newest value is and draws a row
 * for each window, or says in one sentence why it shows no number: the role
 * adapter hands over none, the account runs under an API key, or no session
 * under it handed over a value. It counts the live panes and the headless
 * sessions that work or wait for the machine under it, with their work
 * items, and says its last refresh and whether "Refresh usage" stands.
 * None against a daemon that keeps no accounts.
 */
export function usageBlocks(held: HeldAccounts | null, front: number, now: number, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], workItems: readonly WorkItem[]): UsageBlock[] {
  if (held === null) return [];
  const ordered = [...held.accounts.filter((account) => account.id === front), ...held.accounts.filter((account) => account.id !== front)];
  return ordered.map((account) => {
    const panes = sessions.filter((session) => session.alive && session.accountId === account.id);
    const working = headless.filter((session) => headlessRuns(session) && session.accountId === account.id);
    const ids = [...new Set([...panes.map((session) => session.workItemId), ...working.map((session) => session.workItemId)])];
    const reason = noNumber(held, account);
    const shown = reason === null && account.limits.some(holdsValue);
    return {
      id: account.id,
      name: account.name,
      inFront: account.id === front,
      age: shown ? `As of ${ageOf(Math.max(...account.limits.map((limit) => limit.at)), now)} ago` : null,
      says: shown ? null : (reason ?? NO_VALUE_SAYS),
      windows: shown ? windowRows(account.limits, account.forecasts ?? [], now) : [],
      runs: runsWords(panes.length, working.length),
      workItems: ids.flatMap((id) => workItems.filter((workItem) => workItem.id === id).map((workItem) => ({ id: workItem.id, title: workItem.title }))),
      refreshed: refreshWords(account.refresh, now),
      offersRefresh: offersRefresh(held, account, sessions, headless),
    };
  });
}
