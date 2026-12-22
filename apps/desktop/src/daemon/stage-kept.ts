// How a stage's session stood as it ended: how large its context came to
// stand, until when the provider keeps that context in its cache, and which
// rules it ran under (docs/architecture.md, "State lives in three places").
// The role sessions hand each model call a session reports to `withCache` as
// it ends (`daemon-role-sessions.ts`), and the session's entry of the ledger
// carries what `keptOf` judges when the session ends.
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { RoleEvent } from "./adapters/adapter";

/** One model call of a session, as the adapter's `used` event gives it. */
export type EndedCall = Pick<Extract<RoleEvent, { type: "used" }>, "usage" | "cacheMs">;

/** What a session's model calls said until now: the largest context one was given, or null where none named a count, the shortest lifetime their cache writes named, or null where none named one, and when the last one ended. */
export interface SessionCache {
  context: number | null;
  cacheMs: number | null;
  lastAt: number;
}

/**
 * What a session's calls said, with one more call that ended at `at`. A
 * call's context is its input tokens, the tokens it read from the cache and
 * those it wrote to it, added up, and a count the agent did not report adds
 * nothing.
 */
export function withCache(held: SessionCache | null, call: EndedCall, at: number): SessionCache {
  const counts = call.usage.models.flatMap((model) => [model.inputTokens, model.cacheReadTokens, model.cacheWriteTokens]).filter((count) => count !== null);
  const contexts = [held?.context ?? null, counts.length === 0 ? null : counts.reduce((sum, count) => sum + count, 0)].filter((context) => context !== null);
  const lifetimes = [held?.cacheMs ?? null, call.cacheMs ?? null].filter((lifetime) => lifetime !== null);
  return { context: contexts.length === 0 ? null : Math.max(...contexts), cacheMs: lifetimes.length === 0 ? null : Math.min(...lifetimes), lastAt: at };
}

/** The `kept` of a session's entry, from what its calls said and the digest of the rules its run was launched under: null where no call named a count, where no cache write named a lifetime, and where the run named no rules. */
export function keptOf(cache: SessionCache | null, rules: string | undefined): LedgerEntry["kept"] {
  if (cache === null || cache.context === null || cache.cacheMs === null || rules === undefined) return null;
  return { context: cache.context, until: cache.lastAt + cache.cacheMs, rules };
}
