// layer: process
// The machine reader's own `du` (`src/daemon/machine.ts#SYSTEM`), run on a
// folder of the case's own: it is handed the signal a size is read with, so
// the daemon's close ends a measure's `du` under way (issue #410).
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readMachine } from "../src/daemon/machine";

describe("the machine's own `du`", () => {
  it("is handed the signal the size is read with: a read whose signal fired gives no size, and the same read without it gives the folder's, so the daemon's close ends a `du` under way", async () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-du-")));
    try {
      writeFileSync(join(folder, "a"), "x".repeat(8192));
      // No probe is given, so the reader runs /usr/bin/du itself.
      const reader = readMachine({}, {});
      expect(await reader.sizeOf(folder)).toBeGreaterThan(0);
      const ended = new AbortController();
      ended.abort();
      expect(await reader.sizeOf(folder, ended.signal)).toBeNull();
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
