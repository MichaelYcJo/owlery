// layer: logic
// The failed-check events of a followed pull request, judged from values
// (`src/daemon/check-failures.ts`): which events stand after a read of the
// watch, which owe a read of their output, the pull request with a read
// output, and how the store reads an event. The events read through a daemon,
// with a stand-in for `gh`, stand in `daemon-pull-request.test.ts`.
import { describe, expect, it } from "vitest";
import { failedCheckOf, failuresAfter, isFailedCheck, withFailures, withOutput } from "../src/daemon/check-failures";
import type { FailedCheck, PullRequest, PullRequestCheck } from "../src/shared/protocol-github";

const HEAD = "a".repeat(40);
const NEW_HEAD = "b".repeat(40);
const failed = (name: string, link: string | null = `https://github.com/owner/project/runs/${name}`): PullRequestCheck => ({ name, state: "failed", link });
const event = (name: string, more: Partial<FailedCheck> = {}): FailedCheck => ({ name, link: `https://github.com/owner/project/runs/${name}`, head: HEAD, since: 5, output: "kept", ...more });
/** What a judgment reads beside the read: the daemon's clock 9, the machine's 1,000,000, a rest wait of 300,000 ms, and the tries given by the event's name. */
const reads = (tried: Record<string, number> = {}) => ({ at: 9, clock: 1_000_000, restMs: 300_000, tried: (each: FailedCheck) => tried[each.name] });

describe("which events stand after a read", () => {
  it("makes one new event for each check the read lists failed, in its order, at the read's head and time, its output unread, and owes each a read of its output (P4)", () => {
    const list: PullRequestCheck[] = [failed("build"), failed("lint", null), { name: "records", state: "passed", link: null }, { name: "docs", state: "pending", link: null }];
    const { events, owed } = failuresAfter({ head: HEAD, list }, undefined, reads());
    expect(events).toEqual([
      { name: "build", link: "https://github.com/owner/project/runs/build", head: HEAD, since: 9, output: "unread" },
      { name: "lint", link: null, head: HEAD, since: 9, output: "unread" },
    ]);
    expect(owed).toEqual(events);
  });

  it("keeps a stored event of the same name at the same head with its since and its output, takes the read's address, and owes it no read where its output was read (P2, P4)", () => {
    const stored = [event("build", { link: "https://github.com/owner/project/runs/old" }), event("lint", { output: "none" })];
    const { events, owed } = failuresAfter({ head: HEAD, list: [failed("lint"), failed("build"), failed("test")] }, stored, reads());
    expect(events).toEqual([event("lint", { output: "none" }), event("build"), { ...event("test"), since: 9, output: "unread" }]);
    expect(owed.map(({ name }) => name)).toEqual(["test"]);
  });

  it("lets an event go where the read no longer lists its check failed at its head, as a pass, a run again or a moved head, and makes a new one of the same name at a new head (P5)", () => {
    const stored = [event("build"), event("lint")];
    expect(failuresAfter({ head: HEAD, list: [{ name: "build", state: "passed", link: null }, { name: "lint", state: "pending", link: null }] }, stored, reads()).events).toEqual([]);
    expect(failuresAfter({ head: NEW_HEAD, list: [failed("build")] }, stored, reads()).events).toEqual([{ ...event("build"), head: NEW_HEAD, since: 9, output: "unread" }]);
  });

  it("makes one event of a name the read lists failed twice, the first, since a client asks for an output by the name", () => {
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://two")] }, undefined, reads()).events).toEqual([{ name: "build", link: "https://one", head: HEAD, since: 9, output: "unread" }]);
  });

  it("owes an unread event's output again only where this daemon began no read of it or began the last one the rest wait or longer ago (P6)", () => {
    const stored = [event("never", { output: "unread" }), event("late", { output: "unread" }), event("soon", { output: "unread" })];
    const list = [failed("never"), failed("late"), failed("soon")];
    const { owed } = failuresAfter({ head: HEAD, list }, stored, reads({ late: 700_000, soon: 700_001 }));
    expect(owed.map(({ name }) => name)).toEqual(["never", "late"]);
  });
});

describe("the pull request with its events", () => {
  const pullRequest: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [failed("build")], listCount: 1, readAt: 9, failure: null };

  it("holds the events given, and no field where none is given, as a store of an earlier build holds none", () => {
    expect(withFailures(pullRequest, [event("build")])).toEqual({ ...pullRequest, failedChecks: [event("build")] });
    expect(withFailures({ ...pullRequest, failedChecks: [event("build")] }, [])).toEqual(pullRequest);
    expect("failedChecks" in withFailures({ ...pullRequest, failedChecks: [event("build")] }, [])).toBe(false);
  });

  it("takes a read output for an event that still stands unread, and none where the event cleared, was read or the work item stores no pull request (P6)", () => {
    const stored = { ...pullRequest, failedChecks: [event("lint"), event("build", { output: "unread" })] };
    expect(withOutput(stored, { name: "build", head: HEAD }, "none")).toEqual({ ...pullRequest, failedChecks: [event("lint"), event("build", { output: "none" })] });
    expect(withOutput(stored, { name: "build", head: NEW_HEAD }, "kept")).toBeNull();
    expect(withOutput(stored, { name: "lint", head: HEAD }, "kept")).toBeNull();
    expect(withOutput(pullRequest, { name: "build", head: HEAD }, "kept")).toBeNull();
    expect(withOutput(null, { name: "build", head: HEAD }, "kept")).toBeNull();
    expect(withOutput(undefined, { name: "build", head: HEAD }, "kept")).toBeNull();
  });
});

describe("an event as the store reads it", () => {
  it("reads an event with its five fields, a null address among them, copies only those, and refuses one whose field is of another kind", () => {
    expect(isFailedCheck(event("build", { link: null }))).toBe(true);
    expect(failedCheckOf({ ...event("build"), extra: 1 } as FailedCheck)).toEqual(event("build"));
    for (const wrong of [null, "build", { ...event("build"), name: 1 }, { ...event("build"), link: undefined }, { ...event("build"), head: null }, { ...event("build"), since: "5" }, { ...event("build"), output: "read" }]) expect(isFailedCheck(wrong), JSON.stringify(wrong)).toBe(false);
  });
});
