// layer: logic
// The tries of an owed commit (`src/daemon/word-tries.ts`), of the person's
// words and of a change of the route: whether what runs holds a try, whether
// a try is due, the tries after a failure, what the commit waits for, and
// the count of the tries that have not ended.
// Each case gives the functions what runs and what was tried, and reads what
// they answer; none starts a command.
import { describe, expect, it } from "vitest";
import type { PaneStage } from "../src/shared/protocol-work-item";
import { RECORDS_LEFT_WAITS } from "../src/daemon/session-left";
import { type TryAt, WORD_RETRY_MAX_MS, WORD_RETRY_MS, type WhatRuns, type WordTries, owedWaits, triedAgain, tryDue, tryHeld, whileCounted } from "../src/daemon/word-tries";

const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };
const ROUND: PaneStage = { kind: "round", round: 1, since: 0 };
const GATE: PaneStage = { kind: "gate", round: 1, since: 0 };
const TRIED: WordTries = { failures: 1, said: "the hook says no.", why: "the hook says no", due: 1000, text: "the record", head: "abc1234" };
/** A turn of the pass before the failed try is due, with the file and the head as they stood at it, and the try not held the turn before. */
const BEFORE_DUE: TryAt = { now: 999, released: false, text: "the record", head: "abc1234" };

describe("whether what runs holds a try", () => {
  it("holds neither kind where nothing runs", () => {
    expect([tryHeld("words", IDLE), tryHeld("route", IDLE)]).toEqual([false, false]);
  });

  it("holds both kinds where the chain runs, and where a session of the work item works", () => {
    expect([tryHeld("words", { ...IDLE, chain: true }), tryHeld("route", { ...IDLE, chain: true })]).toEqual([true, true]);
    expect([tryHeld("words", { ...IDLE, works: true }), tryHeld("route", { ...IDLE, works: true })]).toEqual([true, true]);
  });

  it("holds a change of the route and not the words where a pane's stage stands or the worktree's broad gate runs", () => {
    expect([tryHeld("words", { ...IDLE, paneStage: ROUND }), tryHeld("route", { ...IDLE, paneStage: ROUND })]).toEqual([false, true]);
    expect([tryHeld("words", { ...IDLE, paneStage: GATE }), tryHeld("route", { ...IDLE, paneStage: GATE })]).toEqual([false, true]);
  });

  it("holds both kinds where the chain's next start still has the records to look at, and says what ends that, before the last failed try's reason (#2037)", () => {
    const left = { ...IDLE, recordsLeft: true };
    expect([tryHeld("words", left), tryHeld("route", left), owedWaits("words", left, undefined), owedWaits("route", left, TRIED), owedWaits("words", { ...left, chain: true }, undefined)?.waits]).toEqual([true, true, { waits: "retry", why: RECORDS_LEFT_WAITS }, { waits: "retry", why: RECORDS_LEFT_WAITS }, "session"]);
  });
});

describe("the count of the tries that have not ended", () => {
  it("holds the work item from the first try's start until the last of two has ended, whichever ends first, gives what each try gives, and counts no other work item", async () => {
    for (const order of [[0, 1], [1, 0]] as const) {
      const running = new Map<number, number>();
      const ends: ((made: string) => void)[] = [];
      const tries = [0, 1].map(() => whileCounted(running, 7, () => new Promise<string>((resolve) => ends.push(resolve))));
      expect([...running]).toEqual([[7, 2]]);
      ends[order[0]]?.("the first to end");
      expect(await tries[order[0]]).toBe("the first to end");
      expect([...running]).toEqual([[7, 1]]);
      ends[order[1]]?.("the last to end");
      expect(await tries[order[1]]).toBe("the last to end");
      expect([...running]).toEqual([]);
    }
  });

  it("gives the count of a try that throws back, one that throws before its first wait among them, and throws what it threw, so the work item is not held for good", async () => {
    const running = new Map<number, number>();
    await expect(whileCounted(running, 7, () => Promise.reject(new Error("the store is gone")))).rejects.toThrow("the store is gone");
    expect([...running]).toEqual([]);
    const thrown = (): Promise<void> => {
      throw new Error("no store");
    };
    await expect(whileCounted(running, 7, thrown)).rejects.toThrow("no store");
    expect([...running]).toEqual([]);
  });
});

describe("whether a try that nothing holds is due", () => {
  it("is due where no try has failed", () => {
    expect(tryDue(undefined, BEFORE_DUE)).toBe(true);
  });

  it("is not due before the wait after the failure is over, with the file and the head as they stood", () => {
    expect(tryDue(TRIED, BEFORE_DUE)).toBe(false);
  });

  it("is due where the turn before found it held, before the wait is over", () => {
    expect(tryDue(TRIED, { ...BEFORE_DUE, released: true })).toBe(true);
  });

  it("is due once the wait is over, at its last moment and after it", () => {
    expect([tryDue(TRIED, { ...BEFORE_DUE, now: 1000 }), tryDue(TRIED, { ...BEFORE_DUE, now: 5000 })]).toEqual([true, true]);
  });

  it("is due where the file's text is another than at the failure, a file that cannot be read among it", () => {
    expect([tryDue(TRIED, { ...BEFORE_DUE, text: "the record, edited" }), tryDue(TRIED, { ...BEFORE_DUE, text: null })]).toEqual([true, true]);
  });

  it("is due where the branch's head is another than at the failure, a head no longer read among it", () => {
    expect([tryDue(TRIED, { ...BEFORE_DUE, head: "def5678" }), tryDue(TRIED, { ...BEFORE_DUE, head: null })]).toEqual([true, true]);
  });
});

describe("the tries after a failure", () => {
  const FAILED = { said: "error: the hook says no.\nhint: see the hook", now: 10_000, retryMs: 200, text: "the record", head: "abc1234" };

  it("counts the first failure, names its reason from git's first line, and is due the first wait after it, with the file and the head it was made at", () => {
    expect(triedAgain(undefined, FAILED)).toEqual({ failures: 1, said: FAILED.said, why: "error: the hook says no", due: 10_200, text: "the record", head: "abc1234" });
  });

  it("doubles the wait at each further failure", () => {
    const second = triedAgain(triedAgain(undefined, FAILED), FAILED);
    const third = triedAgain(second, FAILED);
    expect([second.failures, second.due, third.failures, third.due]).toEqual([2, 10_400, 3, 10_800]);
  });

  it("waits the default first wait where the options name none, and never longer than the most", () => {
    expect(triedAgain(undefined, { ...FAILED, retryMs: undefined }).due).toBe(10_000 + WORD_RETRY_MS);
    expect(triedAgain({ ...TRIED, failures: 20 }, { ...FAILED, retryMs: undefined }).due).toBe(10_000 + WORD_RETRY_MAX_MS);
  });

  it("says git said nothing where it printed no line, and cuts the periods and the colon at the end of its reason", () => {
    expect([triedAgain(undefined, { ...FAILED, said: "\n  \n" }).why, triedAgain(undefined, { ...FAILED, said: "  refused:..\n" }).why]).toEqual(["git said nothing", "refused"]);
  });
});

describe("what an owed commit waits for", () => {
  it("is nothing before the first try has failed, where nothing runs, for both kinds", () => {
    expect([owedWaits("words", IDLE, undefined), owedWaits("route", IDLE, undefined)]).toEqual([null, null]);
  });

  it("is the last failed try's reason where one failed, for both kinds", () => {
    expect([owedWaits("words", IDLE, TRIED), owedWaits("route", IDLE, TRIED)]).toEqual([
      { waits: "retry", why: "the hook says no" },
      { waits: "retry", why: "the hook says no" },
    ]);
  });

  it("is a session where the chain runs, each kind in its own words, ahead of a working session, and for a change of the route ahead of a failed try too", () => {
    const runs = { ...IDLE, chain: true, works: true };
    expect([owedWaits("words", runs, undefined), owedWaits("route", runs, TRIED)]).toEqual([
      { waits: "session", why: "the work item's chain is running" },
      { waits: "session", why: "a stage of the work item's chain is running" },
    ]);
  });

  it("is the last failed try's reason for the words while the chain runs, since the chain tries their commit itself before a build (#2026)", () => {
    expect(owedWaits("words", { ...IDLE, chain: true, works: true }, TRIED)).toEqual({ waits: "retry", why: "the hook says no" });
  });

  it("is a session where a session of the work item works, ahead of a pane's stage and a failed try, for both kinds", () => {
    const runs = { ...IDLE, works: true, paneStage: GATE };
    expect([owedWaits("words", runs, TRIED), owedWaits("route", runs, TRIED)]).toEqual([
      { waits: "session", why: "a session of the work item, or an agent it started, is working" },
      { waits: "session", why: "a session of the work item, or an agent it started, is working" },
    ]);
  });

  it("is a pane's stage or the worktree's broad gate for a change of the route, ahead of a failed try, and neither for the words", () => {
    expect([owedWaits("route", { ...IDLE, paneStage: ROUND }, TRIED), owedWaits("route", { ...IDLE, paneStage: GATE }, undefined)]).toEqual([
      { waits: "session", why: "a pane of the work item is running a stage of its chain" },
      { waits: "session", why: "the worktree's broad gate is running or waits for its turn" },
    ]);
    expect([owedWaits("words", { ...IDLE, paneStage: ROUND }, TRIED), owedWaits("words", { ...IDLE, paneStage: GATE }, undefined)]).toEqual([{ waits: "retry", why: "the hook says no" }, null]);
  });
});
