// layer: logic
// The mark of the case that runs, which `running-case.ts`, a setup file of
// every project of the configuration, sets for each case (issue #977), read
// in this file's own run: in a case's body, in a timer the body set, and in
// the hooks around it. `running-case-projects.test.ts` reads the mark in a
// run of the configuration's projects, and `running-case.test.ts` at a call
// of the built app.
import { performance as realPerformance } from "node:perf_hooks";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runningCase, type RunningCase } from "./case-mark";
import { recordReading } from "./recorded-times";

describe("the mark of the case that runs (H4)", () => {
  /** What each hook of this group read, in the order the hooks ran. */
  const hooks: (RunningCase | undefined)[] = [];
  beforeEach(() => {
    hooks.push(runningCase());
  });
  afterEach(() => {
    hooks.push(runningCase());
  });

  it("marks the body with the case's full name, not ended, awaiting no wait, for each call it makes, a timer's among them", async (context) => {
    const mark = runningCase();
    expect(mark).toEqual({ name: context.task.fullName, ended: false, awaiting: new Set() });
    expect(await new Promise((resolve) => setTimeout(() => resolve(runningCase()), 10))).toBe(mark);
  });

  it("gives the next case a mark of its own, and the hooks none", (context) => {
    expect(runningCase()?.name).toBe(context.task.fullName);
    expect(hooks).toEqual([undefined, undefined, undefined]);
  });
});

describe("the time of a case's body, which its limit bounds (H1 `cases[].ms`)", () => {
  /** How long each case's `beforeEach` and its body await. */
  const HOOK_MS = 150;
  const BODY_MS = 40;
  /** The time each case's body took, as its meta holds it once the body has settled. */
  const bodies: unknown[] = [];
  beforeEach(() => new Promise((resolve) => setTimeout(resolve, HOOK_MS)));
  afterEach(({ task }) => {
    bodies.push((task.meta as Record<string, unknown>).bodyMs);
  });

  it("awaits in its body", () => new Promise((resolve) => setTimeout(resolve, BODY_MS)));

  it("holds the time of the body, from the call Vitest makes under the limit to its settle, and none of the case's hooks", () => {
    const [body] = bodies;
    recordReading("the milliseconds a case's body took that awaits `BODY_MS` after a `beforeEach` that awaits `HOOK_MS`", body as number);
    expect(body).toBeGreaterThanOrEqual(BODY_MS - 5);
    // A body's time that held the case's `beforeEach` would be the hook's wait and the body's own.
    expect(body).toBeLessThan(HOOK_MS + BODY_MS);
    expect(Number.isInteger(body)).toBe(true);
  });
});

describe("the time of a body that moves fake timers (H1 `cases[].ms`)", () => {
  /** How far the body moves the faked clock. */
  const MOVED_MS = 60_000;
  /** How long the body that moves the faked clock waits before it fakes it. */
  const PAUSE_MS = 20;
  /** What the process's own clock read when the body that moves the faked clock began, which the faked clock, counted from its install, does not hold. */
  let startedAt = 0;
  /** The time each case's body took, as its meta holds it once the body has settled. */
  const bodies: unknown[] = [];
  afterEach(({ task }) => {
    vi.useRealTimers();
    bodies.push((task.meta as Record<string, unknown>).bodyMs);
  });

  it("fakes the clock and moves it", async () => {
    // The wait puts the process's own clock past the reading the case's mark took when the body began, by at least this much, so a body timed on the faked clock reads more than the bound below by as much.
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    startedAt = realPerformance.now();
    vi.useFakeTimers({ toFake: ["Date", "performance"] });
    vi.advanceTimersByTime(MOVED_MS);
  });

  it("holds the time the body took, and not the span it moved the faked clock", () => {
    const [body] = bodies;
    recordReading("the milliseconds a case's body took that moved the faked clock `MOVED_MS`", body as number);
    expect(body).toBeGreaterThanOrEqual(0);
    // A body timed on the faked clock would read the move, less what the process's own clock had read when the clock was faked, since the fake one counts from its install, so the bound is that.
    expect(body).toBeLessThan(MOVED_MS - startedAt);
  });
});
