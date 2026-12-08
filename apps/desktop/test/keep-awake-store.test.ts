// layer: logic
// The file that keeps the choice to keep the Mac awake
// (`src/daemon/keep-awake.ts#KeepAwakeStore`), read as a daemon starts. The
// choice as a daemon tells it, and the hold it takes, stand in
// `daemon-machine-awake.test.ts`.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { KeepAwakeStore } from "../src/daemon/keep-awake";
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
