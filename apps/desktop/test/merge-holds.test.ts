// layer: logic
// The holds of a delegated merge that take more than the values of one read
// (`src/daemon/merge-holds.ts`, H1 of #2016): whether the work item stands
// still, whether the branch has more than one open pull request, whether a
// workflow waits for an approval, over a run of reads, whether a check GitHub
// does not list has stayed unlisted, over one with the clock given, and
// whether a stored hold ended on this Mac while GitHub's reads fail. The read
// of a hotfix press takes git, and stands with the daemon's cases
// (`watch-merge-persons.test.ts`).
import { describe, expect, it } from "vitest";
import { UNNAMED_BASE_SAYS } from "../src/daemon/chain/pull-request";
import type { GhRead } from "../src/daemon/check-output";
import { approvalSays } from "../src/daemon/head-runs";
import { Approvals, type HereReads, UnlistedChecks, type UnlistedRead, endedHere, severalOpen, standsStill } from "../src/daemon/merge-holds";
import type { WhatRuns } from "../src/daemon/word-tries";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import type { PersonHold } from "../src/shared/protocol-github";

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

describe("whether a workflow of the head waits for an approval (#2016, H1's check)", () => {
  const runs = (status: string, conclusion: string | null): string => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 1, workflow_id: 1, name: "check", event: "pull_request", status, conclusion, created_at: "2026-12-27T10:00:00Z" }] });
  /** What each of a run of reads of one work item gave, with the answer of the runs, the checks as they stood and the stored hold on a check at each, and how often GitHub was asked. */
  const run = async (...reads: [string | Error, string | null, string?][]) => {
    const approvals = new Approvals();
    const gave: (string | null)[] = [];
    let asked = 0;
    for (const [answer, at, stood = null] of reads) {
      const read: GhRead = () => ((asked += 1), answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer));
      gave.push(await approvals.waits(1, read, HEAD, at, stood));
    }
    return { gave, asked };
  };
  const [WAITS, RUNS] = [runs("completed", "action_required"), runs("in_progress", null)];
  const SAYS = approvalSays("check");

  it("is read at each read while one does, and again only once the checks changed where none did", async () => {
    expect(await run([WAITS, "a"], [WAITS, "a"], [RUNS, "a"], [WAITS, "a"], [WAITS, "b"])).toEqual({ gave: [SAYS, SAYS, null, null, SAYS], asked: 4 });
    expect(await run([runs("completed", "success"), "a"], [WAITS, "a"])).toEqual({ gave: [null, null], asked: 1 });
  });

  it("is read at each read where the checks are not named, as for a check GitHub does not list, and after a read that failed", async () => {
    expect(await run([RUNS, null], [RUNS, null], [WAITS, null])).toEqual({ gave: [null, null, SAYS], asked: 3 });
    expect(await run([new Error("HTTP 502"), "a"], ["no JSON", "a"], [WAITS, "a"])).toEqual({ gave: [null, null, SAYS], asked: 3 });
  });

  it("stands through a read that did not say, as it was stored before it or with the words of another that failed, and ends at the first that says none does, and no such read makes one of another hold on a check", async () => {
    const failed: [string | Error, string | null][] = [[new Error("HTTP 502"), "a"], ["no JSON", null]];
    for (const stood of [SAYS, `${SAYS}${LAST_READ_FAILED}gh failed.`]) for (const read of failed) expect((await run([...read, stood], [RUNS, "a", stood])).gave).toEqual([SAYS, null]);
    for (const read of failed) expect((await run([...read, "The workflow check is in_progress on the pull request's head."])).gave).toEqual([null]);
  });

  it("is read again at the checks that had none, once one was found at others", async () => {
    expect(await run([RUNS, "a"], [WAITS, "b"], [WAITS, "a"])).toEqual({ gave: [null, SAYS, SAYS], asked: 3 });
  });

  it("is read again of a work item that was dropped", async () => {
    const approvals = new Approvals();
    const read = (answer: string) => approvals.waits(1, () => Promise.resolve(answer), HEAD, "a", null);
    await read(RUNS);
    approvals.drop(1);
    expect(await read(WAITS)).toBe(SAYS);
  });
});

describe("whether a stored hold ended on this Mac, which a failed read of GitHub does not say (#2016, H7)", () => {
  /** The holds given ended, each at a commit HEAD of GitHub, with what the Mac holds: by default every one of them has ended. */
  const ended = async (personHold: PersonHold | undefined, more: Partial<HereReads> = {}, held = `${UNNAMED_BASE_SAYS}the clone has no remote.`) =>
    endedHere({ personHold, head: HEAD, held }, { folder: () => true, head: () => Promise.resolve(HEAD), record: () => Promise.resolve(false), named: () => Promise.resolve({}), start: () => Promise.resolve(null), ...more });

  it("did where what it waited for stands here: the folder, the branch, the branch at GitHub's head, a remote for the base, a chain that would start for the merge of the base, and a record that leaves the person nothing", async () => {
    for (const hold of ["folder", "branch", "head", "local", "start", "read", "record", "reversal", "step"] as const) expect(await ended(hold), hold).toEqual([hold]);
  });

  it("did for a start of the bring-up that something else than the person holds now, and did not where only they end what refuses it, or git does not say", async () => {
    expect(await ended("start", { start: () => Promise.resolve("itself") })).toEqual(["start"]);
    for (const ends of ["person", "read"] as const) expect(await ended("start", { start: () => Promise.resolve(ends) }), ends).toEqual([]);
  });

  it("did not where that does not stand, nor for a base the clone holds alone, nor for a hold GitHub alone ends, nor where none stood", async () => {
    expect(await ended("folder", { folder: () => false })).toEqual([]);
    for (const hold of ["branch", "head", "read"] as const) expect(await ended(hold, { head: () => Promise.resolve(null) }), hold).toEqual([]);
    expect(await ended("head", { head: () => Promise.resolve("b".repeat(40)) })).toEqual([]);
    for (const hold of ["read", "record", "reversal", "step"] as const) expect(await ended(hold, { record: (at) => Promise.resolve(at === HEAD) }), hold).toEqual([]);
    expect(await ended("local", {}, "The base is a branch of this clone.")).toEqual([]);
    for (const hold of ["call", "base", "into", "draft", "method", "several", "body", "check", "queue", "unread", undefined] as const) expect(await ended(hold), String(hold)).toEqual([]);
  });

  it("stands where git does not say", async () => {
    const fails = () => Promise.reject(new Error("fatal: the disk is gone"));
    for (const [hold, more] of [["branch", { head: fails }], ["read", { record: fails }], ["local", { named: fails }], ["start", { start: fails }]] as const) expect(await ended(hold, more), hold).toEqual([]);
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
