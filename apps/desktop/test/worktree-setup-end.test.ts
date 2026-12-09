// layer: logic
// The end of a new worktree's setup (`src/daemon/worktree-setup.ts#endedSetup`):
// whether it succeeded, from its command's exit, its copies and what ended
// it. The case gives a running setup as a value and starts no process; the
// cases of the read, the copy and the start of a setup, which run git, are
// `worktree-setup.test.ts`'s.
import { describe, expect, it } from "vitest";
import { endedSetup } from "../src/daemon/worktree-setup";

describe("endedSetup", () => {
  const RUNNING = { copied: [".env"], copiedCount: 1, failedCopies: [], command: "make", paneId: 3, state: "running" as const, exitCode: null, failure: null, startedAt: 5, endedAt: null };

  it("succeeds where the command exited with 0, no copy failed and nothing ended it, and fails otherwise", () => {
    expect(endedSetup(RUNNING, { exitCode: 0, failure: null }, 9)).toEqual({ ...RUNNING, state: "succeeded", exitCode: 0, endedAt: 9 });
    expect(endedSetup(RUNNING, { exitCode: 3, failure: null }, 9)).toEqual({ ...RUNNING, state: "failed", exitCode: 3, endedAt: 9 });
    expect(endedSetup({ ...RUNNING, failedCopies: [{ path: ".env.secret", why: "EACCES" }] }, { exitCode: 0, failure: null }, 9)).toMatchObject({ state: "failed", exitCode: 0 });
    expect(endedSetup({ ...RUNNING, failure: "git failed" }, { exitCode: 0, failure: null }, 9)).toMatchObject({ state: "failed", failure: "git failed" });
    expect(endedSetup(RUNNING, { exitCode: 0, failure: "The setup pane ended before its command did." }, 9)).toMatchObject({ state: "failed", exitCode: 0, failure: "The setup pane ended before its command did." });
  });
});
