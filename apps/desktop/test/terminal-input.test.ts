// layer: logic
// The queue of what a pane's terminal is given (`src/daemon/terminal-input.ts`),
// on a descriptor that is no terminal's. The cases that need a terminal stand
// in `pty.test.ts`, and those of when it tries again in
// `terminal-input-waits.test.ts`.
import { closeSync, mkdtempSync, openSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { TerminalInput } from "../src/daemon/terminal-input";

it("throws nothing and keeps nothing where a write fails for another reason than a full terminal", () => {
  const folder = mkdtempSync(join(tmpdir(), "owlery-input-"));
  const path = join(folder, "file");
  writeFileSync(path, "");
  // A descriptor opened for reading refuses each write with `EBADF`.
  const fd = openSync(path, "r");
  try {
    const input = new TerminalInput({ fd, closed: () => false });
    expect(() => input.write("k")).not.toThrow();
    expect(input["waiting"]).toEqual([]);
  } finally {
    closeSync(fd);
    rmSync(folder, { recursive: true });
  }
});
