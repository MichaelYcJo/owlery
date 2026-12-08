// layer: process
// The program the memory measurement gives a pane as its shell
// (`memory.ts#PRINTER`), run as the daemon runs `$SHELL` at its start.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { PRINTER } from "./memory";

describe("the memory measurement's printer", () => {
  it("has a pane's process that exits at once and prints nothing where its input is no terminal", () => {
    // The daemon runs $SHELL that way to look for `claude`, and a printer that stayed would never let that look end.
    expect(execFileSync(PRINTER, ["-l", "-i", "-c", "true"], { stdio: ["pipe", "pipe", "ignore"], timeout: 2_000 }).length).toBe(0);
  });
});
