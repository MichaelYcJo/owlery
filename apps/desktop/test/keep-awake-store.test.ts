// layer: logic
// The file that keeps the choice to keep the Mac awake
// (`src/daemon/keep-awake.ts#KeepAwakeStore`), read as a daemon starts, and
// the choice a client's `setKeepAwake` changes it to
// (`src/daemon/keep-awake.ts#keepAwakeTaken`). The choice as a daemon tells
// it, the file it writes and the hold it takes stand in
// `daemon-machine-awake.test.ts`.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { KeepAwakeStore, keepAwakeTaken } from "../src/daemon/keep-awake";
import { removeFolder } from "./remove-folder";

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) removeFolder(folder);
});

describe("KeepAwakeStore", () => {
  it.each([
    ["a choice that is none of the three", '{"choice":"sometimes"}'],
    ["text that is no JSON", "always"],
    ["JSON that is no record", "null"],
  ])("reads a file that holds %s as the choice `working`", (_, text) => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-keep-awake-"));
    folders.push(runDir);
    writeFileSync(join(runDir, "keep-awake.json"), text);
    expect(new KeepAwakeStore(runDir).get()).toBe("working");
  });
});

describe("the choice a client sets", () => {
  it("takes one of the three that does not stand, where the daemon can hold the Mac awake, and none that is none of the three, absent, the one that stands, or any where the daemon can hold nothing", () => {
    expect([keepAwakeTaken(true, "never", "working"), keepAwakeTaken(true, "always", "never")]).toEqual(["never", "always"]);
    expect([keepAwakeTaken(true, "sometimes", "working"), keepAwakeTaken(true, undefined, "working"), keepAwakeTaken(true, "working", "working"), keepAwakeTaken(false, "never", "working")]).toEqual([null, null, null, null]);
  });
});
