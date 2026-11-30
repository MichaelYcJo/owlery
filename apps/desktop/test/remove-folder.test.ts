// layer: process
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { removeFolder } from "./remove-folder";
import { traced } from "./repositories";

// A second process that writes one file after another into the folder it is given, for 300 ms.
const WRITER = `const { writeFileSync } = require("node:fs"); const dir = process.argv[1]; const end = Date.now() + 300; let n = 0; while (Date.now() < end) { try { writeFileSync(dir + "/w" + n++, "x\\n"); } catch {} }`;

/** A folder of 200 files, with the writer started and writing into it before it is given back. */
async function writtenInto(): Promise<{ folder: string; ended: Promise<unknown> }> {
  const folder = mkdtempSync(join(tmpdir(), "owlery-removal-"));
  for (let i = 0; i < 200; i++) writeFileSync(join(folder, `f${i}`), "x\n");
  // Precondition: the suite runs in Electron's Node with ELECTRON_RUN_AS_NODE=1, so process.execPath runs the script as Node.
  const child = spawn(process.execPath, ["-e", WRITER, folder], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
  const ended = new Promise((resolve) => child.on("exit", resolve));
  while (!existsSync(join(folder, "w0"))) await new Promise((resolve) => setTimeout(resolve, 2));
  return { folder, ended };
}

describe("removeFolder", () => {
  it("removes a folder a second process writes files into during the removal, where one rmSync throws ENOTEMPTY", async () => {
    const { folder, ended } = await writtenInto();
    await removeFolder(folder);
    expect(existsSync(folder)).toBe(false);
    await ended;
    rmSync(folder, { recursive: true, force: true });
  });
});

describe("traced", () => {
  it("reads no line git has not ended: a start event with no line end is not counted, and one with its line end is", async () => {
    const started = await traced(async () => {
      const folder = process.env.GIT_TRACE2_EVENT ?? "";
      writeFileSync(join(folder, "ended"), `${JSON.stringify({ event: "start", sid: "a", argv: ["git", "ended"] })}\n`);
      writeFileSync(join(folder, "unended"), JSON.stringify({ event: "start", sid: "b", argv: ["git", "unended"] }));
    });
    expect(started).toEqual([["ended"]]);
  });
});
