// layer: process
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { removeFolder } from "./remove-folder";
import { traced } from "./repositories";
import { until } from "./waits";

// A second process that writes one file after another into the folder it is given until it is ended, for 20 s at most.
const WRITER = `const { writeFileSync } = require("node:fs"); const dir = process.argv[1]; const end = Date.now() + 20000; let n = 0; while (Date.now() < end) { try { writeFileSync(dir + "/w" + n++, "x\\n"); } catch {} }`;

/**
 * A folder holding 300 files and the folders `a`, `m` and `z` of 300 files
 * each, with the writer started and writing into `m` before it is given
 * back, and `end`, which ends the writer and then removes the folder. A
 * removal that stops at `m` leaves files of the folder that stood before it.
 */
async function writtenInto(): Promise<{ folder: string; end: () => Promise<void> }> {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-removal-")));
  for (let i = 0; i < 300; i++) writeFileSync(join(folder, `t${i}`), "x\n");
  for (const name of ["a", "m", "z"]) {
    mkdirSync(join(folder, name));
    for (let i = 0; i < 300; i++) writeFileSync(join(folder, name, `f${i}`), "x\n");
  }
  // Precondition: the suite runs in Electron's Node with ELECTRON_RUN_AS_NODE=1, so process.execPath runs the script as Node.
  const child = spawn(process.execPath, ["-e", WRITER, join(folder, "m")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
  const ended = new Promise((resolve) => child.on("exit", resolve));
  // The reads stand 2 ms apart, so the folder is given back while the writer has written few files.
  await until(() => (existsSync(join(folder, "m", "w0")) ? true : undefined), "the writer's first file", { poll: 2 });
  return {
    folder,
    end: async () => {
      child.kill("SIGKILL");
      await ended;
      rmSync(folder, { recursive: true, force: true });
    },
  };
}

describe("removeFolder", () => {
  it("throws once where a second process writes files into the folder during the removal, naming each path it wrote that stands, relative to the folder, and none that stood before the removal", async () => {
    const { folder, end } = await writtenInto();
    try {
      let thrown: unknown;
      try {
        removeFolder(folder);
      } catch (error) {
        thrown = error;
      }
      expect(thrown).toBeInstanceOf(Error);
      const says = `${folder} was not removed: a process the case did not wait for wrote into it during the removal, and these paths came into it or were written: `;
      const message = (thrown as Error).message;
      expect(message.slice(0, says.length)).toBe(says);
      const named = JSON.parse(message.slice(says.length)) as string[];
      expect(named.length).toBeGreaterThan(0);
      expect(named.filter((path) => !/^m\/w\d+$/u.test(path))).toEqual([]);
    } finally {
      await end();
    }
  });

  it("names a path that stood before the removal and was written during it, in place or made again at its name, and none that the removal had not reached", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-removal-")));
    try {
      mkdirSync(join(folder, "held"));
      mkdirSync(join(folder, "again"));
      for (const path of ["again/lock", "gone", "held/log", "held/unreached"]) writeFileSync(join(folder, path), "x\n");
      // A removal beside a writer: it takes three paths, the writer makes two of them again with the bytes they held and adds a line to another, and the system then refuses the folder.
      const beside = (at: string): void => {
        unlinkSync(join(at, "gone"));
        rmSync(join(at, "again"), { recursive: true });
        mkdirSync(join(at, "again"));
        writeFileSync(join(at, "again", "lock"), "x\n");
        appendFileSync(join(at, "held", "log"), "a line\n");
        rmdirSync(at);
      };
      expect(() => removeFolder(folder, beside)).toThrow(new Error(`${folder} was not removed: a process the case did not wait for wrote into it during the removal, and these paths came into it or were written: ["again","again/lock","held/log"]`));
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("says that nothing written stands where the file that stopped the removal went again", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-removal-")));
    try {
      mkdirSync(join(folder, "held"));
      writeFileSync(join(folder, "held", "unreached"), "x\n");
      const beside = (at: string): void => {
        writeFileSync(join(at, "late"), "x\n");
        try {
          rmdirSync(at);
        } finally {
          unlinkSync(join(at, "late"));
        }
      };
      expect(() => removeFolder(folder, beside)).toThrow(new Error(`${folder} was not removed: a process the case did not wait for wrote into it during the removal, and nothing it wrote stands there now`));
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("removes a file it is given as one, and takes a path that is not there as no failure", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-removal-")));
    try {
      writeFileSync(join(folder, "file"), "x\n");
      removeFolder(join(folder, "file"));
      removeFolder(join(folder, "none"));
      expect(readdirSync(folder)).toEqual([]);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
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
