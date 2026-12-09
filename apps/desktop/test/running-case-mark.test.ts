// layer: logic
// The mark of the case that runs, which `running-case.ts`, a setup file of
// every project of the configuration, sets for each case (issue #977), read
// in this file's own run: in a case's body, in a timer the body set, and in
// the hooks around it. `running-case-projects.test.ts` reads the mark in a
// run of the configuration's projects, and `running-case.test.ts` at a call
// of the built app.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runningCase, type RunningCase } from "./case-mark";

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
