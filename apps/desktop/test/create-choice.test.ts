// layer: logic
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createChoice, readCreateChoice, writeCreateChoice } from "../src/main/create-choice";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A folder that stands in for the app's user data folder. */
function userData(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-user-data-"));
  cleanups.push(() => {
    chmodSync(dir, 0o700);
    rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}

describe("createChoice", () => {
  it("reads a non-empty string as the choice it names, as it is, and anything else as no choice (scenario S7)", () => {
    for (const value of ["hand-over", "shell", "claude", "a kind a later daemon offers"]) expect(createChoice(value)).toBe(value);
    for (const value of ["", null, undefined, 7, true, ["shell"], { create: "shell" }]) expect([value, createChoice(value)]).toEqual([value, null]);
  });
});

describe("readCreateChoice and writeCreateChoice", () => {
  it("reads no choice where the file is absent, is not JSON, holds no `create`, or holds a `create` that is null or not a string (scenario S7)", () => {
    const dir = userData();
    expect(readCreateChoice(dir)).toBeNull();
    for (const text of ["{ not json", "null", "[]", "{}", JSON.stringify({ create: null }), JSON.stringify({ create: 3 }), JSON.stringify({ create: "" }), JSON.stringify({ editor: "shell" })]) {
      writeFileSync(join(dir, "create-choice.json"), text);
      expect([text, readCreateChoice(dir)]).toEqual([text, null]);
    }
  });

  it("keeps the hand-over or a kind of pane in `create-choice.json`, readable by the person alone, and reads it back (scenario S5, H1)", () => {
    const dir = userData();
    expect(writeCreateChoice(dir, "hand-over")).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, "create-choice.json"), "utf8"))).toEqual({ create: "hand-over" });
    expect(statSync(join(dir, "create-choice.json")).mode & 0o777).toBe(0o600);
    expect(readCreateChoice(dir)).toBe("hand-over");
    expect(writeCreateChoice(dir, "shell")).toBe(true);
    expect(readCreateChoice(dir)).toBe("shell");
  });

  it("forgets the choice where null is kept, and reads no choice after it (H1)", () => {
    const dir = userData();
    writeCreateChoice(dir, "shell");
    expect(writeCreateChoice(dir, null)).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, "create-choice.json"), "utf8"))).toEqual({ create: null });
    expect(readCreateChoice(dir)).toBeNull();
  });

  it("keeps no value that names no choice, and leaves the choice kept before", () => {
    const dir = userData();
    writeCreateChoice(dir, "claude");
    for (const value of ["", 7, undefined, ["shell"], { create: "shell" }]) expect([value, writeCreateChoice(dir, value)]).toEqual([value, false]);
    expect(readCreateChoice(dir)).toBe("claude");
  });

  it("answers false where the disk refuses the write, and reads no choice then (scenario S9)", () => {
    const dir = userData();
    expect(writeCreateChoice(join(dir, "no", "such", "folder"), "shell")).toBe(false);
    chmodSync(dir, 0o500);
    expect(writeCreateChoice(dir, "shell")).toBe(false);
    expect(readCreateChoice(dir)).toBeNull();
  });

  it("reads the file at each call, so a choice another process kept is the one read (scenario S10)", () => {
    const dir = userData();
    expect(readCreateChoice(dir)).toBeNull();
    writeFileSync(join(dir, "create-choice.json"), JSON.stringify({ create: "hand-over" }));
    expect(readCreateChoice(dir)).toBe("hand-over");
    writeFileSync(join(dir, "create-choice.json"), JSON.stringify({ create: "shell", later: { a: 1 } }));
    expect(readCreateChoice(dir)).toBe("shell");
  });
});
