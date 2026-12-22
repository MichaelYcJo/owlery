// layer: logic
// How a stage's session stood as it ended (`src/daemon/stage-kept.ts`): the
// largest context its model calls were given, until when the provider keeps
// it, and the rules it ran under. The role session's keeping of its calls,
// and its entry, stand in `daemon-role-sessions-ledger.test.ts`.
import { describe, expect, it } from "vitest";
import { type EndedCall, type SessionCache, keptOf, withCache } from "../src/daemon/stage-kept";

const HOUR = 60 * 60_000;
const FIVE_MINUTES = 5 * 60_000;

/** A call that was given `input` tokens, read `read` from the cache and wrote `write` to it, for as long as `cacheMs` where it names one. */
const call = (input: number | null, read: number | null, write: number | null, cacheMs?: number): EndedCall => ({
  usage: { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: input, outputTokens: 900_000, cacheReadTokens: read, cacheWriteTokens: write, costUsd: null }] },
  ...(cacheMs === undefined ? {} : { cacheMs }),
});

/** What a session whose calls ended at 1,000 ms, 2,000 ms and so on kept of them. */
const session = (...calls: EndedCall[]): SessionCache | null => calls.reduce<SessionCache | null>((held, each, index) => withCache(held, each, (index + 1) * 1000), null);

describe("keptOf", () => {
  it("gives the largest context a call was given, its input, its cache reads and its cache writes added up and its output left out, though a later call was given less, and the time of the last call plus the lifetime (S1)", () => {
    expect(keptOf(session(call(1, 10, 100, HOUR), call(2, 110, 5000, HOUR), call(3, 300, 0)), "r-1")).toEqual({ context: 5112, until: 3000 + HOUR, rules: "r-1" });
  });

  it("counts the shorter lifetime where the session's cache writes named two, whichever call named it", () => {
    expect(keptOf(session(call(1, 0, 10, FIVE_MINUTES), call(1, 10, 5, HOUR)), "r-1")).toMatchObject({ until: 2000 + FIVE_MINUTES });
    expect(keptOf(session(call(1, 0, 10, HOUR), call(1, 10, 5, FIVE_MINUTES)), "r-1")).toMatchObject({ until: 2000 + FIVE_MINUTES });
  });

  it("adds nothing for a count the agent did not report, and gives none where no call reported one", () => {
    expect(keptOf(session(call(null, 40, null, HOUR), call(null, null, null)), "r-1")).toEqual({ context: 40, until: 2000 + HOUR, rules: "r-1" });
    expect(keptOf(session(call(null, null, null, HOUR)), "r-1")).toBeNull();
  });

  it("gives none where the session reported no call, where no call named a lifetime, and where the run named no rules (S1)", () => {
    expect(keptOf(session(), "r-1")).toBeNull();
    expect(keptOf(session(call(1, 10, 0)), "r-1")).toBeNull();
    expect(keptOf(session(call(1, 10, 100, HOUR)), undefined)).toBeNull();
  });
});
