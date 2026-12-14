// layer: logic
// The record of a typed run a person makes into an editor (`typed-record.ts`,
// #1230): the file stands from the start, holds each item ended so far on the
// disk before the next one starts, holds what the editors' run kept as its
// typing ended, and holds how the case ended, `"passed"` or the message of the
// error it failed with.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { keeping, typedRecord } from "./typed-record";

const OPENING = { date: "2026-12-14", macos: "26.5", electron: "39.0.0", xterm: "6.0.0" };

/** The record's file as the disk holds it now. */
const onDisk = (path: string): unknown => JSON.parse(readFileSync(path, "utf8"));

describe("a typed run's record", () => {
  let folder: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "owlery-typed-record-test-"));
  });

  afterEach(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  it("stands from the start in a folder of its own named for the run, with no result and no end", () => {
    const record = typedRecord<string>("owlery-editors-typed-", OPENING, folder);
    expect(dirname(dirname(record.path))).toBe(folder);
    expect(basename(dirname(record.path))).toMatch(/^owlery-editors-typed-.+$/);
    expect(basename(record.path)).toBe("record.json");
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: [], typingEnd: null, ended: null });
  });

  it("holds on the disk every item ended so far, in the order typed, before the next item starts", () => {
    const record = typedRecord<{ item: string }>("owlery-editors-typed-", OPENING, folder);
    record.took({ item: "한글" });
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: [{ item: "한글" }], typingEnd: null, ended: null });
    record.took({ item: "하나" });
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: [{ item: "한글" }, { item: "하나" }], typingEnd: null, ended: null });
    expect(record.results).toEqual([{ item: "한글" }, { item: "하나" }]);
  });

  it("holds what the run kept as its typing ended, with the items before it, until the case ends", () => {
    const record = typedRecord<string, { noted: string[] }>("owlery-editors-typed-", OPENING, folder);
    record.took("한글");
    record.typingEnded({ noted: ["keydown KeyW"] });
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: ["한글"], typingEnd: { noted: ["keydown KeyW"] }, ended: null });
    expect(record.typingEnd).toEqual({ noted: ["keydown KeyW"] });
  });

  it("holds that the case passed where its body returned", async () => {
    const record = typedRecord<string>("owlery-korean-file-edit-", OPENING, folder);
    await keeping(record, async () => {
      record.took("한글");
    });
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: ["한글"], typingEnd: null, ended: "passed" });
  });

  it("holds each item ended before an error and the error's message, and throws the error again", async () => {
    const record = typedRecord<string>("owlery-editors-typed-", OPENING, folder);
    const thrown = new Error("timed out after 600000 ms waiting for the act that ends 하나 in Monaco");
    await expect(
      keeping(record, async () => {
        record.took("한글");
        throw thrown;
      }),
    ).rejects.toBe(thrown);
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: ["한글"], typingEnd: null, ended: thrown.message });
  });

  it("holds what was thrown where it is no error", async () => {
    const record = typedRecord<string>("owlery-editors-typed-", OPENING, folder);
    await expect(keeping(record, () => Promise.reject("stopped"))).rejects.toBe("stopped");
    expect(onDisk(record.path)).toEqual({ ...OPENING, results: [], typingEnd: null, ended: "stopped" });
  });
});
