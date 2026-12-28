// layer: logic
// Whether a daemon that is not at work stays or ends
// (`src/daemon/stay.ts`), and what the watch of the pull requests waits for
// (`src/daemon/watch-waits.ts`), from values alone (#2049, H1 and H2). The
// exit a running daemon makes of both is in `daemon-stay.test.ts`.
import { describe, expect, it } from "vitest";
import { STAY_LIMIT_MS, type StayReads, stayOwes, type Wait } from "../src/daemon/stay";
import { WatchWaits } from "../src/daemon/watch-waits";

describe("what a daemon that is not at work owes", () => {
  const WAITS: Wait[] = [{ is: "checks", workItemId: 1 }];
  const SINCE = 1_000;
  const owes = (given: Partial<StayReads>) => stayOwes({ waits: WAITS, since: SINCE, now: SINCE, readAgain: false, ...given });

  it.each([
    ["ends with nothing to wait for, at once and past the limit", { waits: [] }, { waits: [], now: SINCE + STAY_LIMIT_MS, readAgain: true }, { ends: "idle" }],
    ["stays while a wait stands, up to the limit from when it was last at work", {}, { now: SINCE + STAY_LIMIT_MS - 1 }, "stays"],
    ["reads each wait once more at the limit, however far past it the clock is", { now: SINCE + STAY_LIMIT_MS }, { now: SINCE + 3 * STAY_LIMIT_MS }, "reads"],
    ["ends at the limit where a wait still stands after that read", { now: SINCE + STAY_LIMIT_MS, readAgain: true }, { now: SINCE + 3 * STAY_LIMIT_MS, readAgain: true }, { ends: "wait limit" }],
  ] satisfies [string, Partial<StayReads>, Partial<StayReads>, ReturnType<typeof stayOwes>][])("%s", (_says, one, other, owed) => {
    expect([owes(one), owes(other)]).toEqual([owed, owed]);
  });

  it("stays for an act under way as for a check, and ends at the limit with one that has no end (S9)", () => {
    const waits: Wait[] = [{ is: "act" }];
    expect([owes({ waits }), owes({ waits, now: SINCE + STAY_LIMIT_MS }), owes({ waits, now: SINCE + STAY_LIMIT_MS, readAgain: true })]).toEqual(["stays", "reads", { ends: "wait limit" }]);
  });

  it("holds the limit at six hours", () => {
    expect(STAY_LIMIT_MS).toBe(21_600_000);
  });
});

describe("what the watch of the pull requests waits for", () => {
  type Followed = { item: { id: number; pullRequest: { checks: "pending" | "passed" | "failed" | "none" } | null } };
  const followed = (...checks: ("pending" | "passed" | "failed" | "none")[]): Followed[] => checks.map((each, index) => ({ item: { id: index + 1, pullRequest: { checks: each } } }));

  it("is each followed pull request whose checks run, and none whose checks ended or that has none", () => {
    expect(new WatchWaits(() => followed("passed", "pending", "failed", "none")).waits()).toEqual([{ is: "checks", workItemId: 2 }]);
  });

  it("is one whose head was sent until a read GitHub answered, and none that the watch no longer follows", () => {
    let items = followed("none", "none");
    const waits = new WatchWaits(() => items);
    waits.sent(1);
    expect(waits.waits()).toEqual([{ is: "checks", workItemId: 1 }]);
    waits.read(1, { failure: "GitHub did not answer" });
    waits.read(2, { failure: null });
    expect(waits.waits()).toEqual([{ is: "checks", workItemId: 1 }]);
    items = followed("none", "none").slice(1);
    expect(waits.waits()).toEqual([]);
    items = followed("none", "none");
    waits.read(1, { failure: null });
    expect(waits.waits()).toEqual([]);
  });
});
