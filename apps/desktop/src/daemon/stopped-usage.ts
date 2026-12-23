// What a session used that ran and ended with no result, for its entry of the
// ledger (docs/architecture.md, "State lives in three places"): one the
// daemon stopped, at its limit, at its budget in tokens, at a request or at
// the daemon's close, one whose process ended by itself, and one a crash of
// the daemon cut, whose entry the next daemon writes. Such a session's
// stream names no cost. The agent's own total in its log does, once the
// session's process has ended, and it holds every start of the conversation.
// Every value and every read is given, and nothing here names an agent.
import type { LedgerEntry, Usage } from "../shared/protocol-ledger";
import type { LoggedUsage } from "./adapters/adapter";
import type { ResumedConversation } from "./session-resume";
import { usageLess, usageSum } from "./usage-sums";

/**
 * The usage of the session: the agent's total less what the conversation's
 * earlier starts used, where that leaves a model, and else `streamed`, what
 * the stream reported of the model calls that ended, with no cost, or null
 * where it reported none. A log whose newest total has model calls after it
 * holds an earlier start's total alone, which is not this session's, and
 * neither is a total whose earlier starts' part nobody knows.
 */
export function stoppedUsage(logged: LoggedUsage | null, resumed: Pick<ResumedConversation, "used"> | null, streamed: Usage | null): Usage | null {
  if (logged?.of !== "conversation" || (resumed !== null && resumed.used === null)) return streamed;
  const own = usageLess(logged.usage, resumed?.used ?? null);
  return own.models.length === 0 ? streamed : own;
}

/**
 * The usage of a session a crash of the daemon cut, whose stream nobody read
 * to its end: the agent's total less what `earlier`, the entries of the same
 * session, hold (`stoppedUsage`), or the calls the log holds after its newest
 * total as they stand, an earlier stage's among them where that stage left no
 * total, and null where the log gives neither. The log names no speaker, so
 * the calls of a person who went on with the conversation after the crash are
 * counted too.
 */
export function cutUsage(logged: LoggedUsage | null, earlier: readonly Pick<LedgerEntry, "usage">[]): Usage | null {
  const used = usageSum(earlier.flatMap(({ usage }) => (usage === null ? [] : [usage])));
  return stoppedUsage(logged, earlier.length === 0 ? null : { used }, logged?.of === "calls" ? logged.usage : null);
}

/**
 * The usage of a session whose process `stop` ends (`stoppedUsage`), read
 * once the process has ended. A stop, or a read of the log, that fails leaves
 * what the stream reported, and so does a process that has not ended within
 * `waitMs`, so nothing that waits for the entry waits for such a process.
 */
export async function usageOnceEnded(stop: () => Promise<void>, waitMs: number, logged: () => Promise<LoggedUsage | null>, session: { resumed: Pick<ResumedConversation, "used"> | null; calls: Usage | null }): Promise<Usage | null> {
  let timer: NodeJS.Timeout | undefined;
  try {
    const ended = await Promise.race([stop().then(() => true), new Promise<false>((resolve) => (timer = setTimeout(() => resolve(false), waitMs)))]);
    return ended ? stoppedUsage(await logged(), session.resumed, session.calls) : session.calls;
  } catch {
    return session.calls;
  } finally {
    clearTimeout(timer);
  }
}
