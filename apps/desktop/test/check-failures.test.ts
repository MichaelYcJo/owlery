// layer: logic
// The failed-check events of a followed pull request, judged from values
// (`src/daemon/check-failures.ts`): which events stand after a read of the
// watch, which owe a read of their output, the pull request with a read
// output, the events a store of a read takes from the pull request stored
// meanwhile, the failed checks a hand to the crafter takes and their mark
// once handed, and how the store reads an event. The events read through a
// daemon, with a stand-in for `gh`, stand in `daemon-pull-request.test.ts`,
// and the hand through a daemon in `daemon-line-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { checksHandedIn, checksPicked, eventKey, failedCheckOf, failuresAfter, failuresCarried, failuresKept, isFailedCheck, withFailures, withOutput } from "../src/daemon/check-failures";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import type { FailedCheck, PullRequest, PullRequestCheck } from "../src/shared/protocol-github";

const HEAD = "a".repeat(40);
const NEW_HEAD = "b".repeat(40);
const failed = (name: string, link: string | null = `https://github.com/owner/project/runs/${name}`): PullRequestCheck => ({ name, state: "failed", link });
const event = (name: string, more: Partial<FailedCheck> = {}): FailedCheck => ({ name, link: `https://github.com/owner/project/runs/${name}`, head: HEAD, since: 5, output: "kept", ...more });
/** The starts GitHub gives two runs of a check, or two posts of a commit status, one after the other. */
const EARLIER = "2026-12-18T01:37:29Z";
const LATER = "2026-12-18T03:00:46Z";
/** The check `build` failed at its address, with the start given. */
const failedAt = (startedAt: string, link?: string | null): PullRequestCheck => ({ ...failed("build", link), startedAt });
/** What a judgment reads beside the read: the daemon's clock 9, the machine's 1,000,000, a rest wait of 300,000 ms, and the tries given by the event's name. */
const reads = (tried: Record<string, number> = {}) => ({ at: 9, clock: 1_000_000, restMs: 300_000, tried: (each: FailedCheck) => tried[each.name] });

describe("which stored events a store of a newly read pull request judges against", () => {
  const url = "https://github.com/owner/project/pull/1";
  const held: PullRequest = { number: 1, url, state: "closed", head: HEAD, pushed: HEAD, checks: "failed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, failedChecks: [event("build")] };

  it("gives the events of the stored pull request where it is at the read's address, and none at another address or with nothing stored (#1346)", () => {
    expect(failuresCarried(held, url)).toEqual([event("build")]);
    expect(failuresCarried(held, "https://github.com/owner/project/pull/2")).toBeUndefined();
    expect(failuresCarried(null, url)).toBeUndefined();
    expect(failuresCarried(undefined, url)).toBeUndefined();
  });
});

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

  it("makes the event of a workflow run that failed with an output that is none, owes it no read, and keeps it with its hand at the next read, where a failed check of its name that GitHub lists owes its own (#2128 A18, A19)", () => {
    const run = failed("build", "https://github.com/owner/project/actions/runs/9");
    const { events, owed } = failuresAfter({ head: HEAD, list: [run, failed("lint")] }, undefined, { ...reads(), ofRuns: [run] });
    const ofRun: FailedCheck = { name: "build", link: run.link, head: HEAD, since: 9, output: "none", title: null };
    expect(events).toEqual([ofRun, { ...event("lint"), since: 9, output: "unread" }]);
    expect(owed.map(({ name }) => name)).toEqual(["lint"]);
    const again = { ...run };
    expect(failuresAfter({ head: HEAD, list: [again] }, [{ ...ofRun, taken: 3 }], { ...reads(), at: 12, ofRuns: [again] })).toEqual({ events: [{ ...ofRun, taken: 3 }], owed: [] });
    expect(failuresAfter({ head: HEAD, list: [failed("build")] }, undefined, reads()).owed.map(({ name }) => name)).toEqual(["build"]);
  });

  it("keeps the event of a workflow run GitHub last gave as failed at the head, with its since and its hand, through a read that lists no run, and lets it go once GitHub gives the run otherwise or the head moved (round 5's finding 2 of #2128)", () => {
    const run = failed("package", "https://github.com/owner/project/actions/runs/9");
    const [ofRun, ofBuild] = [{ name: "package", link: run.link, head: HEAD, since: 4, output: "none", title: null, taken: 3 }, { name: "build", link: run.link, head: HEAD, since: 5, output: "none", title: null }] as const satisfies readonly FailedCheck[];
    const after = (ofHead: PullRequestCheck[], given: { head?: string; list?: PullRequestCheck[]; stored?: FailedCheck[] } = {}) => failuresAfter({ head: HEAD, list: [], ...given }, given.stored ?? [ofRun], { ...reads(), ofHead });
    expect(after([run])).toEqual({ events: [ofRun], owed: [] });
    // A listed check that failed beside it stands first, and one of its name is the read's own.
    expect(after([run], { list: [failed("lint")] }).events.map(({ name }) => name)).toEqual(["lint", "package"]);
    expect(after([failed("build", run.link)], { list: [failed("build")], stored: [ofBuild] }).events).toEqual([{ ...event("build"), since: 9, output: "unread" }]);
    for (const [ofHead, given] of [[[], {}], [[{ ...run, state: "pending" }], {}], [[{ ...run, startedAt: "2026-12-30T10:00:00Z" }], { stored: [{ ...ofRun, startedAt: "2026-12-30T09:00:00Z" }] }], [[run], { head: "c".repeat(40) }], [[run], { stored: [] }]] as [PullRequestCheck[], Parameters<typeof after>[1]][]) expect(after(ofHead, given).events, JSON.stringify([ofHead, given])).toEqual([]);
  });

  it("keeps a stored event of the same name at the same head and the same address with its since, its output and its hand, and owes it no read where its output was read (P2, P4, S2)", () => {
    const stored = [event("build", { taken: 3 }), event("lint", { output: "none" })];
    const { events, owed } = failuresAfter({ head: HEAD, list: [failed("lint"), failed("build"), failed("test")] }, stored, reads());
    expect(events).toEqual([event("lint", { output: "none" }), event("build", { taken: 3 }), { ...event("test"), since: 9, output: "unread" }]);
    expect(owed.map(({ name }) => name)).toEqual(["test"]);
  });

  it("makes a new event of a check the read lists failed at the same head at another address, as a run of it again that failed again is, with the read's time, its output unread, no hand, and a read of its output owed (#1441 S1)", () => {
    const stored = [event("build", { link: "https://github.com/owner/project/runs/old", taken: 3 }), event("lint")];
    const { events, owed } = failuresAfter({ head: HEAD, list: [failed("build"), failed("lint")] }, stored, reads());
    expect(events).toEqual([{ name: "build", link: "https://github.com/owner/project/runs/build", head: HEAD, since: 9, output: "unread" }, event("lint")]);
    expect(owed).toEqual([events[0]]);
  });

  it("holds a null address equal to a null address alone: an event with none stands where the read gives none, and a read that gives one, or takes it away, makes a new event (#1441 S8)", () => {
    const stored = [event("build", { link: null, taken: 2 })];
    expect(failuresAfter({ head: HEAD, list: [failed("build", null)] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failed("build")] }, stored, reads()).events).toEqual([{ ...event("build"), since: 9, output: "unread" }]);
    expect(failuresAfter({ head: HEAD, list: [failed("build", null)] }, [event("build")], reads()).events).toEqual([{ ...event("build", { link: null }), since: 9, output: "unread" }]);
  });

  it("lets an event go where the read no longer lists its check failed at its head, as a pass, a run again or a moved head, and makes a new one of the same name at a new head (P5)", () => {
    const stored = [event("build"), event("lint")];
    expect(failuresAfter({ head: HEAD, list: [{ name: "build", state: "passed", link: null }, { name: "lint", state: "pending", link: null }] }, stored, reads()).events).toEqual([]);
    expect(failuresAfter({ head: NEW_HEAD, list: [failed("build")] }, stored, reads()).events).toEqual([{ ...event("build"), head: NEW_HEAD, since: 9, output: "unread" }]);
  });

  it("keeps a stored event's hand to the crafter across a read that keeps the event, and none on a new event of the same name at a new head (#72 H1)", () => {
    const stored = [event("build", { taken: 3 }), event("lint")];
    expect(failuresAfter({ head: HEAD, list: [failed("build"), failed("lint")] }, stored, reads()).events).toEqual([event("build", { taken: 3 }), event("lint")]);
    expect(failuresAfter({ head: NEW_HEAD, list: [failed("build")] }, stored, reads()).events).toEqual([{ ...event("build"), head: NEW_HEAD, since: 9, output: "unread" }]);
  });

  it("makes one event of a name the read lists failed twice, the first, since a client asks for an output by the name", () => {
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://two")] }, undefined, reads()).events).toEqual([{ name: "build", link: "https://one", head: HEAD, since: 9, output: "unread" }]);
  });

  it("keeps the stored event where the read lists the check failed twice and one of the two is its address, and makes the first listed a new event where neither is (#1441 S7)", () => {
    const stored = [event("build", { link: "https://two" })];
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://two")] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://two"), failed("build", "https://one")] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), failed("build", "https://three")] }, stored, reads()).events).toEqual([{ name: "build", link: "https://one", head: HEAD, since: 9, output: "unread" }]);
    // A listing of the name at the stored address that did not fail, as a commit status that passed at the same address, keeps nothing.
    expect(failuresAfter({ head: HEAD, list: [failed("build", "https://one"), { name: "build", state: "passed", link: "https://two" }] }, stored, reads()).events).toEqual([{ name: "build", link: "https://one", head: HEAD, since: 9, output: "unread" }]);
  });

  it("makes a new event of a check the read lists failed at the same head and the same address with another start, as a commit status posted failed again or another service's check run run again, with the start, the read's time, its output unread, no hand, and a read of its output owed, and keeps the event with all it holds where the start is the same (#1475 S1, S2, S3)", () => {
    const stored = [event("build", { startedAt: EARLIER, taken: 3 }), event("lint")];
    const { events, owed } = failuresAfter({ head: HEAD, list: [failedAt(LATER), failed("lint")] }, stored, reads());
    expect(events).toEqual([{ name: "build", link: event("build").link, startedAt: LATER, head: HEAD, since: 9, output: "unread" }, event("lint")]);
    expect(owed).toEqual([events[0]]);
    expect(failuresAfter({ head: HEAD, list: [failedAt(EARLIER), failed("lint")] }, stored, reads())).toEqual({ events: stored, owed: [] });
    // The daemon's memory names the two runs apart, and a run with no start apart from both.
    expect(new Set([eventKey(stored[0]!), eventKey(events[0]!), eventKey(event("build"))]).size).toBe(3);
  });

  it("keeps an event a daemon of an earlier build stored, with no start, with its since, its output and its hand where the read lists its check failed at its address, gives it the start the read lists, owes no read of an output kept or none, and makes a later start at that address a new event (#1475 S4)", () => {
    const stored = [event("build", { taken: 3 }), event("lint", { output: "none" }), event("test", { output: "unread" })];
    const list = [failedAt(EARLIER), { ...failed("lint"), startedAt: EARLIER }, { ...failed("test"), startedAt: EARLIER }];
    const { events, owed } = failuresAfter({ head: HEAD, list }, stored, reads());
    expect(events).toEqual([event("build", { taken: 3, startedAt: EARLIER }), event("lint", { output: "none", startedAt: EARLIER }), event("test", { output: "unread", startedAt: EARLIER })]);
    expect(owed.map(({ name }) => name)).toEqual(["test"]);
    expect(failuresAfter({ head: HEAD, list: [failedAt(LATER)] }, events, reads()).events).toEqual([{ ...event("build"), startedAt: LATER, since: 9, output: "unread" }]);
    // A read that lists no start keeps an event's start, and keeps an event with none as it is.
    expect(failuresAfter({ head: HEAD, list: [failed("build")] }, events, reads()).events).toEqual([events[0]]);
    expect(failuresAfter({ head: HEAD, list: [failed("build")] }, stored, reads()).events).toEqual([stored[0]]);
  });

  it("keeps the stored event where the read lists the check failed twice at its address and one of the two is its start, takes the start of the listing at its address for an event with none, and makes the first listed a new event where neither is its run (#1475 S7)", () => {
    const stored = [event("build", { link: "https://two", startedAt: EARLIER })];
    expect(failuresAfter({ head: HEAD, list: [failedAt(LATER, "https://two"), failedAt(EARLIER, "https://two")] }, stored, reads()).events).toEqual(stored);
    expect(failuresAfter({ head: HEAD, list: [failedAt(LATER, "https://two"), failedAt("2026-12-18T04:00:00Z", "https://two")] }, stored, reads()).events).toEqual([{ name: "build", link: "https://two", startedAt: LATER, head: HEAD, since: 9, output: "unread" }]);
    expect(failuresAfter({ head: HEAD, list: [failedAt(EARLIER, "https://one"), failedAt(LATER, "https://two")] }, [event("build", { link: "https://two" })], reads()).events).toEqual([event("build", { link: "https://two", startedAt: LATER })]);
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

  it("takes a read output, with the title the read gave, for an event that still stands unread, and none where the event cleared, was read or the work item stores no pull request (P6, #1387 H2)", () => {
    const stored = { ...pullRequest, failedChecks: [event("lint"), event("build", { output: "unread" })] };
    const build = event("build");
    expect(withOutput(stored, { name: "build", head: HEAD, link: build.link }, "none", null)).toEqual({ ...pullRequest, failedChecks: [event("lint"), event("build", { output: "none", title: null })] });
    expect(withOutput(stored, { name: "build", head: HEAD, link: build.link }, "kept", "Tests failed")).toEqual({ ...pullRequest, failedChecks: [event("lint"), event("build", { title: "Tests failed" })] });
    expect(withOutput(stored, { name: "build", head: NEW_HEAD, link: build.link }, "kept", null)).toBeNull();
    expect(withOutput(stored, { name: "lint", head: HEAD, link: event("lint").link }, "kept", null)).toBeNull();
    expect(withOutput(pullRequest, { name: "build", head: HEAD, link: build.link }, "kept", null)).toBeNull();
    expect(withOutput(null, { name: "build", head: HEAD, link: build.link }, "kept", null)).toBeNull();
    expect(withOutput(undefined, { name: "build", head: HEAD, link: build.link }, "kept", null)).toBeNull();
  });

  it("takes no read output for an event of the same check at the same head and the same address whose start is another's, as the output of an earlier post read after a later post's event was stored, and takes one read before an event with no start took its start (#1475 S1, S5)", () => {
    const stored = { ...pullRequest, failedChecks: [event("build", { output: "unread", startedAt: LATER })] };
    expect(withOutput(stored, { name: "build", head: HEAD, link: event("build").link, startedAt: EARLIER }, "kept", null)).toBeNull();
    expect(withOutput(stored, { name: "build", head: HEAD, link: event("build").link, startedAt: LATER }, "kept", null)?.failedChecks).toEqual([event("build", { startedAt: LATER, title: null })]);
    expect(withOutput(stored, { name: "build", head: HEAD, link: event("build").link }, "none", null)?.failedChecks).toEqual([event("build", { output: "none", startedAt: LATER, title: null })]);
  });

  it("takes no read output for an event of the same check at the same head whose address is another's, as the output of an earlier run read after a later run's event was stored (#1441 S3)", () => {
    const stored = { ...pullRequest, failedChecks: [event("build", { output: "unread", link: "https://github.com/owner/project/runs/later" })] };
    expect(withOutput(stored, { name: "build", head: HEAD, link: "https://github.com/owner/project/runs/earlier" }, "kept", null)).toBeNull();
    expect(withOutput(stored, { name: "build", head: HEAD, link: "https://github.com/owner/project/runs/later" }, "kept", null)).not.toBeNull();
  });
});

describe("the events a read stores beside the pull request stored meanwhile", () => {
  it("takes the output a read of it stored for an event the read gives unread, and the hand stored meanwhile for each event that stands in both, and leaves the rest as the read gave them (#72 W10)", () => {
    const read = [event("build", { output: "unread" }), event("lint", { output: "none" }), event("test", { output: "unread" })];
    const current = [event("build", { taken: 4 }), event("lint", { output: "kept", taken: 4 }), event("docs", { taken: 2 })];
    expect(failuresKept(read, current)).toEqual([event("build", { taken: 4 }), event("lint", { output: "none", taken: 4 }), event("test", { output: "unread" })]);
    expect(failuresKept(read, undefined)).toEqual(read);
    // A read whose call of gh spanned a read of the earlier run's output and a hand of it, and lists the later run: its event is the later run's, unread and open (#1441 S4).
    const later = event("build", { output: "unread", link: "https://github.com/owner/project/runs/later" });
    expect(failuresKept([later], [event("build", { taken: 4 })])).toEqual([later]);
    expect(failuresKept([event("build", { taken: 1 })], [event("build", { taken: null })])).toEqual([event("build", { taken: null })]);
  });

  it("takes the title a read of the output stored meanwhile with the output for an event the read gives unread, and keeps the title of an event whose output the read already held (#1387 H2)", () => {
    const read = [event("build", { output: "unread" }), event("lint", { title: "Lint failed" }), event("test", { output: "unread" })];
    const current = [event("build", { title: "Tests failed" }), event("lint", { title: "Lint failed" }), event("test", { output: "none", title: null })];
    expect(failuresKept(read, current)).toEqual([event("build", { title: "Tests failed" }), event("lint", { title: "Lint failed" }), event("test", { output: "none", title: null })]);
    // A stored event a daemon of an earlier build kept holds no title, and none is made up for it.
    expect(failuresKept([event("build", { output: "unread" })], [event("build")])).toEqual([event("build")]);
  });

  it("gives an event with no start that the read gave its start the output and the hand stored meanwhile, and none of the earlier post's to a later post's event at the same address (#1475 S5)", () => {
    expect(failuresKept([event("build", { output: "unread", startedAt: EARLIER })], [event("build", { output: "kept", taken: 4 })])).toEqual([event("build", { startedAt: EARLIER, taken: 4 })]);
    const later = event("build", { output: "unread", startedAt: LATER });
    expect(failuresKept([later], [event("build", { startedAt: EARLIER, taken: 4 })])).toEqual([later]);
  });
});

describe("the failed checks a hand to the crafter takes", () => {
  const held: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [], listCount: 3, readAt: 9, failure: null, failedChecks: [event("build"), event("lint", { link: null, taken: null }), event("test", { taken: 4 }), event("docs", { head: NEW_HEAD })] };

  it("takes each named check with its name, its head and its address, in the order the pull request lists them, once where it is named twice (#72 H3)", () => {
    const picked = checksPicked(held, 1, [{ kind: "check", name: "lint" }, { kind: "check", name: "build" }, { kind: "check", name: "lint" }]);
    expect(picked).toEqual([
      { event: event("build"), check: { check: { name: "build", head: HEAD, link: "https://github.com/owner/project/runs/build" } } },
      { event: event("lint", { link: null, taken: null }), check: { check: { name: "lint", head: HEAD, link: null } } },
    ]);
  });

  it("refuses an entry that names no check, a check the pull request does not hold failed at its head, and one handed already, taking nothing (#72 W4)", () => {
    expect(checksPicked(held, 1, [{ kind: "check", name: 3 } as unknown as { kind: "check"; name: string }])).toBe("Name each failed check to hand by its name.");
    expect(checksPicked(held, 1, [{ kind: "check", name: "build" }, { kind: "check", name: "deploy" }])).toBe('The pull request of work item 1 holds no check "deploy" that failed at its head.');
    expect(checksPicked(held, 1, [{ kind: "check", name: "docs" }])).toBe('The pull request of work item 1 holds no check "docs" that failed at its head.');
    expect(checksPicked(null, 1, [{ kind: "check", name: "build" }])).toBe('The pull request of work item 1 holds no check "build" that failed at its head.');
    expect(checksPicked(held, 1, [{ kind: "check", name: "test" }])).toBe('The check "test" was handed to the crafter in batch 4 already.');
  });

  it("marks each named event handed in the batch, leaves the others as they were, lets go a name of an event the pull request no longer holds, and adds no events to a pull request that holds none (#72 H1)", () => {
    expect(checksHandedIn(held, [{ name: "build", head: HEAD, link: event("build").link }, { name: "docs", head: HEAD, link: null }, { name: "gone", head: HEAD, link: null }], 7).failedChecks?.map(({ taken }) => taken)).toEqual([7, null, 4, undefined]);
    // An event of the check at another address, a later run's, is not the one handed.
    expect(checksHandedIn(held, [{ name: "build", head: HEAD, link: "https://github.com/owner/project/runs/earlier" }], 7).failedChecks?.map(({ taken }) => taken)).toEqual([undefined, null, 4, undefined]);
    // An event of the check at the same address with another start, a later post's, is not the one handed.
    const posted: PullRequest = { ...held, failedChecks: [event("build", { startedAt: LATER })] };
    expect(checksHandedIn(posted, [event("build", { startedAt: EARLIER })], 7).failedChecks?.[0]?.taken).toBeUndefined();
    expect(checksHandedIn(posted, [event("build", { startedAt: LATER })], 7).failedChecks?.[0]?.taken).toBe(7);
    const none: PullRequest = { ...held, failedChecks: undefined };
    delete none.failedChecks;
    expect(checksHandedIn(none, [{ name: "build", head: HEAD, link: null }], 7)).toEqual(none);
  });
});

describe("an event as the store reads it", () => {
  it("reads an event with its five fields, a null address among them, and its hand where it holds one, copies only those, and refuses one whose field is of another kind", () => {
    expect(isFailedCheck(event("build", { link: null }))).toBe(true);
    expect(isFailedCheck(event("build", { taken: 3 }))).toBe(true);
    expect(isFailedCheck(event("build", { taken: null }))).toBe(true);
    expect(isFailedCheck(event("build", { startedAt: EARLIER }))).toBe(true);
    expect(failedCheckOf({ ...event("build"), extra: 1 } as FailedCheck)).toEqual(event("build"));
    expect(failedCheckOf(event("build", { startedAt: EARLIER }))).toEqual(event("build", { startedAt: EARLIER }));
    expect(failedCheckOf(event("build", { taken: 3 }))).toEqual(event("build", { taken: 3 }));
    expect("taken" in failedCheckOf(event("build", { taken: null }))).toBe(false);
    for (const wrong of [null, "build", { ...event("build"), name: 1 }, { ...event("build"), link: undefined }, { ...event("build"), head: null }, { ...event("build"), since: "5" }, { ...event("build"), output: "read" }, { ...event("build"), taken: "set aside" }, { ...event("build"), taken: 1.5 }, { ...event("build"), startedAt: 5 }, { ...event("build"), startedAt: null }, { ...event("build"), title: 5 }]) expect(isFailedCheck(wrong), JSON.stringify(wrong)).toBe(false);
  });

  it("reads and copies an event's title, text or null, and copies no title an event does not hold (#1387 H2, S8)", () => {
    for (const title of ["Tests failed", null]) {
      expect(isFailedCheck(event("build", { title })), String(title)).toBe(true);
      expect(failedCheckOf(event("build", { title })), String(title)).toEqual(event("build", { title }));
    }
    expect("title" in failedCheckOf(event("build"))).toBe(false);
  });

  it("reads and copies a pull request's checks and events with their starts, and refuses a check whose start is not text (#1475 S3, S4)", () => {
    const pullRequest: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [failedAt(EARLIER), failed("lint")], listCount: 2, readAt: 9, failure: null, failedChecks: [event("build", { startedAt: EARLIER }), event("lint")] };
    expect(isPullRequest(pullRequest)).toBe(true);
    expect(pullRequestOf({ ...pullRequest, list: [{ ...failedAt(EARLIER), extra: 1 } as PullRequestCheck, failed("lint")] })).toEqual(pullRequest);
    expect("startedAt" in (pullRequestOf(pullRequest).list[1] ?? {})).toBe(false);
    for (const startedAt of [5, null]) expect(isPullRequest({ ...pullRequest, list: [{ ...failed("build"), startedAt }] }), String(startedAt)).toBe(false);
  });
});
