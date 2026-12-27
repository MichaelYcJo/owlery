// layer: logic
// The holds of a delegated merge that take more than the values of one read
// (`src/daemon/merge-holds.ts`, H1 of #2016): whether the work item stands
// still, whether the branch has more than one open pull request, and whether a
// check GitHub does not list has stayed unlisted, over a run of reads with the
// clock given. The read of a hotfix press takes git, and stands with the
// daemon's cases (`watch-merge-persons.test.ts`).
import { describe, expect, it } from "vitest";
import { UnlistedChecks, type UnlistedRead, severalOpen, standsStill } from "../src/daemon/merge-holds";
import type { WhatRuns } from "../src/daemon/word-tries";

const HEAD = "a".repeat(40);
const REST = 5 * 60_000;

describe("whether a work item stands still (#2016, H1's head)", () => {
  it("does where no chain, session or pane's stage of it runs, whether or not it has a chain, and does not where its chain stopped", () => {
    const none: WhatRuns = { chain: false, works: false, paneStage: null };
    expect([standsStill(none, null), standsStill(none, { state: "rested" }), standsStill(none, { state: "parked" }), standsStill(none, { state: "stopped" })]).toEqual([true, true, true, false]);
    const running: WhatRuns[] = [{ ...none, chain: true }, { ...none, works: true }, { ...none, paneStage: { kind: "gate", round: 0, since: 1 } }];
    expect(running.map((runs) => standsStill(runs, null))).toEqual([false, false, false]);
  });
});

describe("whether the branch has more than one open pull request (#2016, H1's several)", () => {
  it("is what the read listed, and otherwise what the stored open pull request says from the last read that listed them", () => {
    expect([0, 1, 2].map((listed) => severalOpen(listed, { state: "open", personHold: "several" }))).toEqual([false, false, true]);
    expect([severalOpen(undefined, { state: "open", personHold: "several" }), severalOpen(undefined, { state: "open", personHold: "check" }), severalOpen(undefined, { state: "closed", personHold: "several" }), severalOpen(undefined, null)]).toEqual([true, false, false, false]);
  });
});

describe("whether a check GitHub does not list waits for the person (#2016, H1's check)", () => {
  /** A run of reads of one work item's merge, each at the clock given with what it changes over an unlisted `inspection` at one head with every run ended, and how often GitHub was asked for the runs. */
  const run = async (...reads: Partial<UnlistedRead & { runs: boolean | null }>[]): Promise<{ waits: (boolean | null)[]; asked: number }> => {
    const unlisted = new UnlistedChecks();
    const waits: (boolean | null)[] = [];
    let asked = 0;
    for (const { runs = false, ...more } of reads) waits.push(await unlisted.waits(1, { head: HEAD, check: "inspection", stood: false, now: 0, restMs: REST, unended: () => ((asked += 1), Promise.resolve(runs)), ...more }));
    return { waits, asked };
  };

  it("does at a read at least the rest wait after the first that found it so, and asks for the runs only then", async () => {
    expect(await run({ now: 10 }, { now: 10 + REST - 1 }, { now: 10 + REST }, { now: 10 + 2 * REST })).toEqual({ waits: [false, false, true, true], asked: 2 });
  });

  it("does not while a workflow run of the head has still to end, and does once none has", async () => {
    expect((await run({}, { now: REST, runs: true }, { now: 2 * REST }, { now: 3 * REST, stood: true, runs: true })).waits).toEqual([false, false, true, false]);
  });

  it("counts anew at another head, for another check, and where the clock was set back", async () => {
    expect((await run({}, { now: REST, head: "b".repeat(40) }, { now: 2 * REST, head: "b".repeat(40) })).waits).toEqual([false, false, true]);
    expect((await run({}, { now: REST, check: "suite" }, { now: 2 * REST, check: "suite" })).waits).toEqual([false, false, true]);
    expect((await run({ now: 3 * REST }, { now: REST }, { now: 2 * REST - 1 }, { now: 2 * REST })).waits).toEqual([false, false, false, true]);
  });

  it("stands at the first read of a daemon that started again, and through a read of the runs that failed, which says nothing where it did not stand", async () => {
    expect((await run({ stood: true }, { now: 1, stood: true, runs: null })).waits).toEqual([true, true]);
    expect((await run({}, { now: REST, runs: null })).waits).toEqual([false, null]);
  });

  it("forgets the work item where it is dropped", async () => {
    const unlisted = new UnlistedChecks();
    const read = (now: number) => unlisted.waits(1, { head: HEAD, check: "inspection", stood: false, now, restMs: REST, unended: () => Promise.resolve(false) });
    await read(0);
    unlisted.drop(1);
    expect(await read(REST)).toBe(false);
  });
});
