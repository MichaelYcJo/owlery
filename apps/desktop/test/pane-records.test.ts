// layer: logic
// The pane records (`src/daemon/pane-records.ts`): the daemon's file of the
// panes whose conversation it resumes, `panes.json` of its run folder, which
// outlives the daemon: what it keeps of each pane, the ids it gives, a file it
// cannot read kept aside, a record it cannot read kept and offered nowhere,
// and a field it does not know kept as it stands (#61, S10, H1).
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PANES_FILE, type PaneRecordFields, PaneRecords } from "../src/daemon/pane-records";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-pane-records-"));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** What the console's error stream was told while the case ran. */
function logged(): string[] {
  const said: string[] = [];
  const error = console.error;
  console.error = (...parts: unknown[]) => void said.push(parts.join(" "));
  cleanups.push(() => {
    console.error = error;
  });
  return said;
}

const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
const LATER = "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40";
const FIELDS: PaneRecordFields = { workItemId: 3, kind: "claude", conversation: CONVERSATION, accountId: 0, name: "review", colour: "pink", working: true, endedAt: null };
/** The 2026-12-05 12:00 UTC the cases' stores start at. */
const NOON = Date.UTC(2026, 11, 5, 12);
const fileOf = (runDir: string): unknown => JSON.parse(readFileSync(join(runDir, PANES_FILE), "utf8"));

describe("the pane records", () => {
  it("reads a missing file as no records, writes each record whole into panes.json with the fields H1 names, and a store started on the same run folder reads it back", () => {
    const runDir = runFolder();
    const records = new PaneRecords(runDir, () => NOON);
    expect(records.records()).toEqual([]);
    expect(existsSync(join(runDir, PANES_FILE))).toBe(false);
    const added = records.add(FIELDS);
    expect(added).toEqual({ id: 1, ...FIELDS });
    expect(fileOf(runDir)).toEqual({ records: [{ id: 1, ...FIELDS }], nextId: 2 });
    expect(records.set(1, { conversation: LATER, working: false, endedAt: NOON })).toBe(true);
    expect(records.set(1, { conversation: LATER })).toBe(false);
    expect(new PaneRecords(runDir).records()).toEqual([{ id: 1, ...FIELDS, conversation: LATER, working: false, endedAt: NOON }]);
  });

  it("gives no id twice within the file: not after a remove, not to a store started later, and past the highest id of a file that states no count", () => {
    const runDir = runFolder();
    const records = new PaneRecords(runDir);
    records.add(FIELDS);
    records.add({ ...FIELDS, workItemId: 4 });
    records.remove(2);
    // The file holds the record 1 alone, and the next store gives 3: the id 2 was given.
    expect(new PaneRecords(runDir).add(FIELDS).id).toBe(3);
    expect(new PaneRecords(runDir).add(FIELDS).id).toBe(4);
    writeFileSync(join(runDir, PANES_FILE), JSON.stringify({ records: [{ id: 7, ...FIELDS }] }));
    expect(new PaneRecords(runDir).add(FIELDS).id).toBe(8);
  });

  it("takes out each record of the work items a delete or a removal names, and keeps the others", () => {
    const runDir = runFolder();
    const records = new PaneRecords(runDir);
    records.add(FIELDS);
    records.add({ ...FIELDS, workItemId: 4 });
    records.add({ ...FIELDS, workItemId: 5 });
    records.removeWorkItems(new Set([3, 5]));
    expect(new PaneRecords(runDir).records().map((record) => record.workItemId)).toEqual([4]);
  });

  it("keeps aside a file that holds no JSON, and one whose shape this build does not read, as panes-unread-<UTC time>.json, starts with no records, and says so in its log and to a person (S10)", () => {
    const said = logged();
    const runDir = runFolder();
    writeFileSync(join(runDir, PANES_FILE), "{ not json");
    expect(new PaneRecords(runDir, () => NOON).records()).toEqual([]);
    expect(readdirSync(runDir).sort()).toEqual(["panes-unread-20261205T120000Z.json"]);
    expect(readFileSync(join(runDir, "panes-unread-20261205T120000Z.json"), "utf8")).toBe("{ not json");
    writeFileSync(join(runDir, PANES_FILE), JSON.stringify({ records: "none" }));
    const records = new PaneRecords(runDir, () => NOON);
    expect(records.records()).toEqual([]);
    expect(readdirSync(runDir).sort()).toEqual(["panes-unread-20261205T120000Z-2.json", "panes-unread-20261205T120000Z.json"]);
    expect(said).toEqual([
      `Owlery could not read its list of the panes whose conversations can be resumed, so it kept the file as ${join(runDir, "panes-unread-20261205T120000Z.json")} and started with none. Nothing in that file was changed.`,
      `Owlery could not read its list of the panes whose conversations can be resumed, so it kept the file as ${join(runDir, "panes-unread-20261205T120000Z-2.json")} and started with none. Nothing in that file was changed.`,
    ]);
    expect(records.setAside()?.says).toBe(said[1]);
    expect(records.add(FIELDS).id).toBe(1);
    expect(new PaneRecords(runDir).setAside()).toBeNull();
  });

  it("keeps its records in memory alone where a file it could not read cannot be moved, writes nothing over it, and says so", () => {
    const said = logged();
    const runDir = runFolder();
    const file = join(runDir, PANES_FILE);
    writeFileSync(file, "{ not json");
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const records = new PaneRecords(runDir, () => NOON);
    const says = `Owlery could not read its list of the panes whose conversations can be resumed at ${file}, nor move it aside. The file stays as it is, and no way back to a pane's conversation is kept once the daemon stops.`;
    expect(records.setAside()).toEqual({ refused: file, keptAs: null, partly: false, says });
    expect(said).toHaveLength(1);
    expect(said[0]?.startsWith(`${says} The move failed: EACCES`)).toBe(true);
    chmodSync(runDir, 0o700);
    records.add(FIELDS);
    expect(records.records()).toHaveLength(1);
    expect(readFileSync(file, "utf8")).toBe("{ not json");
  });

  it("keeps a record it cannot read at each write and offers it nowhere, gives its id no second time, and keeps a field it does not know, in a record and beside the records, as it stands (S10)", () => {
    const runDir = runFolder();
    // A record of a kind this build offers no pane of, whole in every other field.
    const unread = { ...FIELDS, id: 5, kind: "another agent" };
    const known = { id: 2, ...FIELDS, later: { kept: true } };
    writeFileSync(join(runDir, PANES_FILE), JSON.stringify({ records: [unread, known, "a word"], version: 9 }));
    const records = new PaneRecords(runDir);
    expect(records.records()).toEqual([{ id: 2, ...FIELDS }]);
    expect(records.accountIds()).toEqual([FIELDS.accountId, FIELDS.accountId, undefined]);
    expect(records.add({ ...FIELDS, workItemId: 6 }).id).toBe(6);
    records.set(2, { name: "renamed" });
    expect(fileOf(runDir)).toEqual({ records: [unread, { ...known, name: "renamed" }, "a word", { id: 6, ...FIELDS, workItemId: 6 }], version: 9, nextId: 7 });
  });

  it("keeps its records in memory alone without a run folder, and where its file cannot be written, which its log says once", () => {
    const memory = new PaneRecords(undefined);
    memory.add(FIELDS);
    expect(memory.records()).toHaveLength(1);
    const said = logged();
    const runDir = runFolder();
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const records = new PaneRecords(runDir);
    records.add(FIELDS);
    records.add(FIELDS);
    expect(records.records()).toHaveLength(2);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the pane records were not written, so the next daemon reads them as they last stood: /);
  });
});
