// layer: logic
// Whether a daemon that is not at work stays or ends
// (`src/daemon/stay.ts`), and what the watch of the pull requests waits for
// (`src/daemon/watch-waits.ts`), from values alone (#2049, H1 and H2). The
// exit a running daemon makes of both is in `daemon-stay.test.ts`.
import { describe, expect, it } from "vitest";
import { LAST_READS, STAY_LIMIT_MS, type StayReads, stayOwes, type Wait } from "../src/daemon/stay";
import { WatchWaits } from "../src/daemon/watch-waits";
import type { PullRequest } from "../src/shared/protocol-github";

describe("what a daemon that is not at work owes", () => {
  const WAITS: Wait[] = [{ is: "checks", workItemId: 1 }];
  const SINCE = 1_000;
  const owes = (given: Partial<StayReads>) => stayOwes({ waits: WAITS, since: SINCE, now: SINCE, readAgain: false, lastReads: 1, ...given });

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

  it("waits another idle wait past the limit where the last read left a wait unsettled, up to the number of such reads, and for no act (S12)", () => {
    const [unsettled, past]: [Wait[], Partial<StayReads>] = [[{ is: "act" }, { is: "build", workItemId: 2, unsettled: true }], { now: SINCE + STAY_LIMIT_MS, readAgain: true }];
    expect([1, LAST_READS - 1, LAST_READS].map((lastReads) => owes({ ...past, waits: unsettled, lastReads }))).toEqual(["stays", "stays", { ends: "wait limit" }]);
    expect(owes({ ...past, waits: unsettled, readAgain: false })).toBe("reads");
    expect(owes({ ...past, waits: [...WAITS, { is: "act" }] })).toEqual({ ends: "wait limit" });
  });

  it("holds the limit at six hours", () => {
    expect(STAY_LIMIT_MS).toBe(21_600_000);
  });
});

describe("what the watch of the pull requests waits for", () => {
  type State = "pending" | "passed" | "failed";
  type Read = Pick<PullRequest, "list" | "head" | "failure">;
  /** A pull request as a read gave it, with a check in each state given. */
  const read = (states: readonly State[], more: Partial<Read> = {}): Read => ({ list: states.map((state, index) => ({ name: `check ${String(index)}`, state, link: null })), head: "a", failure: null, ...more });
  const followed = (...pullRequests: (Read | null)[]) => pullRequests.map((pullRequest, index) => ({ item: { id: index + 1, pullRequest } }));
  const WAIT = { is: "checks", workItemId: 1 };
  const OWED = { ...WAIT, unsettled: true };

  it("is each followed pull request of which a check runs, also beside one that failed, and none whose checks ended or that has none", () => {
    expect(new WatchWaits(() => followed(read(["passed", "failed"]), read(["passed", "pending"]), read(["failed", "pending"]), read([]), null)).waits()).toEqual([{ ...WAIT, workItemId: 2 }, { ...WAIT, workItemId: 3 }]);
  });

  it("is unsettled where GitHub did not answer the last read of a check that runs", () => {
    expect(new WatchWaits(() => followed(read(["pending"], { failure: "GitHub did not answer" }))).waits()).toEqual([OWED]);
  });

  /** The watch of one pull request that stands as given, which `answers` has a read answer, giving whether the next read is soon, what is waited for then, and whether the read ended the wait. */
  const watching = (first: Read) => {
    let stored = first;
    const waits = new WatchWaits(() => followed(stored));
    const answers = (next: Read) => {
      const soon = waits.soon(1, stored, next);
      const before = stored;
      stored = next;
      const over = waits.read(1, before, next);
      return [soon, waits.waits(), over];
    };
    return { waits, answers };
  };

  it.each([
    ["found the last check ended", read(["pending"]), read(["passed"]), false],
    ["found the last check ended beside one that failed", read(["failed", "pending"]), read(["failed", "failed"]), false],
    ["found no check of a head just sent", read([]), read([]), true],
    ["found another head with no check", read(["passed"]), read([], { head: "b" }), false],
  ] as const)("stands for one more read, which comes soon, where a read %s, and is over once that read finds nothing running either", (_says, first, next, sent) => {
    const { waits, answers } = watching(first);
    if (sent) waits.sent(1);
    expect(answers(next)).toEqual([true, [OWED], false]);
    expect(answers(next)).toEqual([false, [], true]);
    expect(answers(next)).toEqual([false, [], false]);
  });

  it("goes on where that one more read finds a check listed only once the one before it ended, as a job that needs another", () => {
    const { answers } = watching(read(["pending"]));
    expect(answers(read(["passed"]))).toEqual([true, [OWED], false]);
    expect(answers(read(["passed", "pending"]))).toEqual([true, [WAIT], false]);
    expect(answers(read(["passed", "passed"]))).toEqual([true, [OWED], false]);
  });

  it("is one whose head was sent until a read GitHub answered, and none that the watch no longer follows", () => {
    let items = followed(read([]), read([]));
    const waits = new WatchWaits(() => items);
    waits.sent(1);
    waits.read(1, read([]), read([], { failure: "GitHub did not answer" }));
    waits.read(2, read([]), read([]));
    expect(waits.waits()).toEqual([OWED]);
    items = items.slice(1);
    expect(waits.waits()).toEqual([]);
    items = followed(read([]), read([]));
    // The read GitHub did not answer is none of the two that find no check.
    waits.read(1, read([]), read([]));
    expect(waits.waits()).toEqual([OWED]);
  });
});
