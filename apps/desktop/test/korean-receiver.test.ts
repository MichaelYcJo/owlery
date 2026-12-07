// layer: process
// What the Korean input case starts outside the app: its receiver, the
// program a pane runs as its shell (`korean-pane.ts#RECEIVER`), run as the
// daemon runs `$SHELL` at its start, and `sw_vers`, which gives the version
// of macOS a typed run is recorded with (`korean-pane.ts#versions`).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RECEIVER, versions } from "./korean-pane";
import { ownPath } from "./own-repository";
import { temporaryRepository } from "./repositories";

describe("the receiver", () => {
  it("exits at once and writes nothing where its input is no terminal", () => {
    // The daemon runs $SHELL that way to look for `claude`, and a receiver that stayed would empty the file the pane's receiver writes.
    const repository = temporaryRepository("receiver");
    try {
      const file = join(repository.base, "received");
      execFileSync(RECEIVER, ["-l", "-i", "-c", "true"], { env: { ...process.env, OWLERY_RECEIVER_FILE: file }, stdio: ["pipe", "ignore", "ignore"], timeout: 2_000 });
      expect(existsSync(file)).toBe(false);
      expect(existsSync(`${file}.pid`)).toBe(false);
    } finally {
      repository.remove();
    }
  });
});

describe("the typed run's versions", () => {
  it("reads the versions a typed run is recorded with", () => {
    // The version `package.json` pins, which is exact, so an upgrade of `@xterm/xterm` moves both sides of the comparison.
    const pinned = (JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { dependencies: Record<string, string> }).dependencies["@xterm/xterm"];
    expect(versions(new Date(2026, 10, 20))).toEqual({ date: "2026-11-20", macos: expect.stringMatching(/^\d+\.\d+/), electron: process.versions.electron, xterm: pinned });
  });
});
