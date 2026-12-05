// layer: logic
import { describe, expect, it } from "vitest";
import { PANE_KINDS } from "../src/daemon/pane-kinds";

describe("PANE_KINDS", () => {
  it("offers the shell, which reports no state, continues no conversation and declares no resume, and Claude Code, which does all three, each with the label a person reads, and both launched under an account (#61, Scope item 7)", () => {
    expect(PANE_KINDS).toEqual([
      { kind: "shell", label: "Shell", reportsState: false, continues: false, accounts: true },
      { kind: "claude", label: "Claude Code", reportsState: true, continues: true, accounts: true, resumes: true },
    ]);
  });
});
