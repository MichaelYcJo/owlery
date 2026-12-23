// layer: logic
// Which usage the ledger's entry of a session that ended with no result takes
// (`src/daemon/stopped-usage.ts`): the agent's own total less the earlier
// starts of its conversation, or what its stream reported.
import { describe, expect, it } from "vitest";
import { cutUsage, stoppedUsage, usageOnceEnded } from "../src/daemon/stopped-usage";
import type { Usage } from "../src/shared/protocol-ledger";

const usage = (tokens: number, costUsd: number | null): Usage => ({ costUsd, converted: true, models: [{ model: "owl-1", inputTokens: tokens, outputTokens: tokens, cacheReadTokens: tokens, cacheWriteTokens: tokens, costUsd }] });
const STREAMED = usage(1, null);

describe("what a session that ended with no result used", () => {
  it("is the agent's own total, and what the stream reported where the log gave nothing, gave calls alone or a total of no model, which a session stopped before a call ended leaves (S9, S11)", () => {
    expect(stoppedUsage({ of: "conversation", usage: usage(3, 0.3) }, null, STREAMED)).toEqual(usage(3, 0.3));
    expect(stoppedUsage(null, null, STREAMED)).toBe(STREAMED);
    expect(stoppedUsage({ of: "calls", usage: usage(3, null) }, null, STREAMED)).toBe(STREAMED);
    expect(stoppedUsage({ of: "conversation", usage: { costUsd: 0, converted: true, models: [] } }, null, null)).toBeNull();
  });

  it("is a resumed session's own part of the total, and never the earlier start's total, whose part it leaves is nothing, nor a total whose earlier starts reported nothing (S12)", () => {
    expect(stoppedUsage({ of: "conversation", usage: usage(5, 0.5) }, { used: usage(3, 0.3) }, STREAMED)).toEqual(usage(2, 0.2));
    expect(stoppedUsage({ of: "conversation", usage: usage(3, 0.3) }, { used: usage(3, 0.3) }, null)).toBeNull();
    expect(stoppedUsage({ of: "conversation", usage: usage(5, 0.5) }, { used: null }, STREAMED)).toBe(STREAMED);
  });

  it("is, for one a crash of the daemon cut, the agent's own total less what the session's earlier entries hold, the calls its log holds as they stand, and nothing where the log gives nothing, a total of no model or one whose earlier part nobody knows (H6)", () => {
    const whole = { of: "conversation" as const, usage: usage(6, 0.6) };
    expect(cutUsage(whole, [])).toEqual(usage(6, 0.6));
    expect(cutUsage(whole, [{ usage: usage(1, 0.1) }, { usage: usage(3, 0.3) }])).toEqual(usage(2, 0.2));
    expect(cutUsage({ of: "calls", usage: usage(2, null) }, [{ usage: usage(3, 0.3) }])).toEqual(usage(2, null));
    expect([cutUsage(null, []), cutUsage(whole, [{ usage: usage(6, 0.6) }]), cutUsage(whole, [{ usage: null }]), cutUsage({ of: "conversation", usage: { costUsd: 0, converted: true, models: [] } }, [])]).toEqual([null, null, null, null]);
  });

  it("is read once the process has ended, and is what the stream reported where the stop or the read fails (S11)", async () => {
    const order: string[] = [];
    const stop = async (): Promise<void> => {
      await Promise.resolve();
      order.push("ended");
    };
    const read = () => {
      order.push("read");
      return Promise.resolve({ of: "conversation" as const, usage: usage(3, 0.3) });
    };
    const session = { resumed: null, calls: STREAMED };
    expect(await usageOnceEnded(stop, 60_000, read, session)).toEqual(usage(3, 0.3));
    expect(order).toEqual(["ended", "read"]);
    expect(await usageOnceEnded(stop, 60_000, () => Promise.reject(new Error("no log")), session)).toBe(STREAMED);
    expect(await usageOnceEnded(() => Promise.reject(new Error("no stop")), 60_000, read, session)).toBe(STREAMED);
  });

  it("is what the stream reported, with no read of the log, where the process has not ended within the wait", async () => {
    const reads: string[] = [];
    const read = () => {
      reads.push("read");
      return Promise.resolve({ of: "conversation" as const, usage: usage(3, 0.3) });
    };
    expect(await usageOnceEnded(() => new Promise(() => {}), 1, read, { resumed: null, calls: STREAMED })).toBe(STREAMED);
    expect(reads).toEqual([]);
  });
});
