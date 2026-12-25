// layer: logic
// A run again of a work item's setup (`src/daemon/setup-again.ts`): the work
// item a client's `runSetup` names, or the refusal of a message that names no
// work item or no size, the refusal while the last setup runs, and the
// sentence of a repository that names no setup. Each case calls the decision
// with values and reads its answer or its sentence; none starts a process or
// reads a folder. The refusals end to end, with the panes, the work items and
// the archive unchanged, and the order of the checks against the copy, stand
// in `daemon-panes-setup.test.ts`.
import { describe, expect, it } from "vitest";
import { checkSetupNotRunning, noSetupSays, setupAgainAsked } from "../src/daemon/setup-again";

/** What a call gives back, or the sentence it throws. */
function outcome(call: () => unknown): unknown {
  try {
    return call();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("a run again of a setup", () => {
  it("names the work item of a message that names it and the size of its pane", () => {
    expect(setupAgainAsked({ workItemId: 4, cols: 80, rows: 24 })).toBe(4);
  });

  it("refuses a message that names no work item, no width or no height", () => {
    for (const message of [{ cols: 80, rows: 24 }, { workItemId: "4", cols: 80, rows: 24 }, { workItemId: 4, rows: 24 }, { workItemId: 4, cols: 80, rows: "24" }]) expect(outcome(() => setupAgainAsked(message)), JSON.stringify(message)).toBe("a run of the setup names a work item and the size of its pane");
  });

  it("refuses while the last setup runs, naming the work item, and lets it run again after one that ended, failed or never ran", () => {
    expect(outcome(() => checkSetupNotRunning(4, { state: "running" }))).toBe("The setup of work item 4 is still running.");
    for (const earlier of [{ state: "succeeded" as const }, { state: "failed" as const }, null, undefined]) expect(outcome(() => checkSetupNotRunning(4, earlier)), JSON.stringify(earlier)).toBeUndefined();
  });

  it("names the repository that has no setup, with both files it reads and the person's own", () => {
    expect(noSetupSays("/work/project")).toBe("/work/project has no setup: it holds neither .worktreeinclude nor .worktreesetup, and you set none of your own in its settings.");
  });
});
