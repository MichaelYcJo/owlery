// layer: logic
// A probe of issue #1365 for #72's real-path run, which is not to merge: its
// one case passes where `GITHUB_ACTIONS` is not defined in its own process's
// environment, and fails where it is defined, whatever its value. GitHub's
// runner sets it to `true`, and the launcher passes the environment it was
// started with to the case.
import { describe, expect, it } from "vitest";

describe("the probe of GitHub's runner", () => {
  it("fails where GITHUB_ACTIONS is defined, whatever its value, and names the value it read", () => {
    const value = process.env.GITHUB_ACTIONS;
    expect(value, `GITHUB_ACTIONS is defined in this run, as ${JSON.stringify(value)}, and the probe of issue #1365 fails wherever it is defined`).toBeUndefined();
  });
});
