// layer: logic
// The role bundle's record of which AgenticSeal release each taken text was
// weighed up to: `taken.json` at the bundle's top, read whole against the
// four folders the bundle holds. The cases read the files in the tree.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** The folders whose files the record lists. */
const FOLDERS = ["agents", "skills", "docs", "templates"];

/** Every file under a folder, by its path from `base`, sorted. */
function filesOf(folder: string, base: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(base, path).split("\\").join("/"));
    }
  };
  walk(folder);
  return found.sort();
}

/** The record's shape: the keys of the object and of each entry of `taken`. */
type TakenRecord = { taken?: { [file: string]: { from?: unknown; release?: unknown } }; own?: unknown };

/**
 * Each fault of `record` against `files`, the files of the four folders, and
 * `held`, every file of the bundle, as a line that names the file or the
 * entry. Nothing when the record holds.
 */
function faultsOf(record: TakenRecord, files: readonly string[], held: readonly string[]): string[] {
  const faults: string[] = [];
  if (JSON.stringify(Object.keys(record).sort()) !== JSON.stringify(["own", "taken"])) faults.push(`the record holds the keys ${Object.keys(record).join(", ")} and not taken and own alone`);
  const taken = record.taken ?? {};
  const own = Array.isArray(record.own) ? (record.own as string[]) : [];
  for (const [file, entry] of Object.entries(taken)) {
    const keys = Object.keys(entry).sort();
    if (JSON.stringify(keys) !== JSON.stringify(["from", "release"])) faults.push(`${file}: the entry holds the keys ${keys.join(", ")} and not from and release alone`);
    if (typeof entry.release !== "string" || !/^\d+\.\d+\.\d+$/u.test(entry.release)) faults.push(`${file}: release is not a string of the form X.Y.Z`);
    if (!Array.isArray(entry.from) || entry.from.length === 0 || entry.from.some((path) => typeof path !== "string" || path === "")) faults.push(`${file}: from is not a non-empty array of paths`);
  }
  for (const file of Object.keys(taken)) if (!held.includes(file)) faults.push(`${file}: a key of taken names no file of the bundle`);
  for (const file of own) if (!held.includes(file)) faults.push(`${file}: a member of own names no file of the bundle`);
  for (const file of files) {
    const places = Number(file in taken) + Number(own.includes(file));
    if (places === 0) faults.push(`${file}: no entry names it, in taken or in own`);
    if (places === 2) faults.push(`${file}: stands in taken and in own`);
  }
  return faults;
}

describe("the role bundle's record of the AgenticSeal release each taken text was weighed up to", () => {
  const record = JSON.parse(readFileSync(join(BUNDLE, "taken.json"), "utf8")) as TakenRecord;
  const held = filesOf(BUNDLE, BUNDLE);
  const files = held.filter((file) => FOLDERS.some((folder) => file.startsWith(`${folder}/`)));

  it("names every file under the four folders in exactly one of taken and own, with an AgenticSeal path and a release for each taken one, and names no file the bundle lacks (S1 and S4)", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(faultsOf(record, files, held)).toEqual([]);
    for (const file of Object.keys(record.taken ?? {})) expect(existsSync(join(BUNDLE, file)), file).toBe(true);
  });

  it("fails, naming the file, for an entry with no release, a release not of the form X.Y.Z or an empty from (S2)", () => {
    const entry = (change: { from?: unknown; release?: unknown }): TakenRecord => ({ taken: { ...record.taken, "agents/crafter.md": change }, own: record.own });
    expect(faultsOf(entry({ from: ["agents/crafter.md"] }), files, held)).toEqual(["agents/crafter.md: the entry holds the keys from and not from and release alone", "agents/crafter.md: release is not a string of the form X.Y.Z"]);
    expect(faultsOf(entry({ from: ["agents/crafter.md"], release: "0.38" }), files, held)).toEqual(["agents/crafter.md: release is not a string of the form X.Y.Z"]);
    expect(faultsOf(entry({ from: [], release: "0.38.4" }), files, held)).toEqual(["agents/crafter.md: from is not a non-empty array of paths"]);
  });

  it("fails, naming the file, for a text of the four folders that no entry names, and for an entry whose file the bundle lacks (S3 and S4)", () => {
    const { "agents/crafter.md": _gone, ...rest } = record.taken ?? {};
    expect(faultsOf({ taken: rest, own: record.own }, files, held)).toEqual(["agents/crafter.md: no entry names it, in taken or in own"]);
    expect(faultsOf({ taken: { ...record.taken, "agents/lost.md": { from: ["agents/lost.md"], release: "0.38.4" } }, own: record.own }, files, held)).toEqual(["agents/lost.md: a key of taken names no file of the bundle"]);
    expect(faultsOf({ taken: record.taken, own: [...(record.own as string[]), "skills/lost/SKILL.md"] }, files, held)).toEqual(["skills/lost/SKILL.md: a member of own names no file of the bundle"]);
    expect(faultsOf({ taken: record.taken, own: [...(record.own as string[]), "agents/crafter.md"] }, files, held)).toEqual(["agents/crafter.md: stands in taken and in own"]);
  });
});
