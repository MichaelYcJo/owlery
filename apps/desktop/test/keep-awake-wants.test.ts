// layer: logic
// When the daemon wants the Mac awake (`apps/desktop/src/daemon/keep-awake.ts#wantsAwake`),
// a decision from the sessions' states. `keep-awake-hold.test.ts` holds the
// hold itself, and `keep-awake.test.ts` the choice in the built app.
import { describe, expect, it } from "vitest";
import { wantsAwake } from "../src/daemon/keep-awake";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";

describe("when the daemon wants the Mac awake", () => {
  const headless = (state: HeadlessInfo["state"]): HeadlessInfo => ({ id: 1, workItemId: 1, prompt: "Which file?", state, answer: "", error: null, usage: null, startedAt: 1, errorOutput: "", stopped: null, role: null, queuedAt: 1 });

  it("holds nothing under `working` for a headless session that waits for the machine alone, which runs no process, and holds for one that works (scenario 9)", () => {
    expect(wantsAwake("working", [], [headless("queued")])).toBe(false);
    expect(wantsAwake("working", [], [headless("queued"), headless("working")])).toBe(true);
    // A chain whose stage waits is a chain that runs, and is held across its wait as across the time between two stages.
    expect(wantsAwake("working", [], [headless("queued")], true)).toBe(true);
  });
});
