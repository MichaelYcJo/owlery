// layer: logic
// The store of the unsaved edits (`src/daemon/unsaved-edits.ts`): one file
// for each work item in `unsaved-edits/` of the daemon's run folder, which
// outlives the daemon: what it keeps of an edit, its replacement whole, its
// letting go, a write that fails, which leaves the earlier edit whole, a
// file it cannot read kept aside, and the names of the folder it reads
// (design H1, H4, acceptance rows U9, U14 and U15).
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { UNSAVED_EDITS_FOLDER, UnsavedEditStore } from "../src/daemon/unsaved-edits";
import type { UnsavedEdit } from "../src/shared/protocol-unsaved-edits";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-unsaved-edits-"));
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

/** The 2026-12-18 12:00 UTC the cases' stores start at. */
const NOON = Date.UTC(2026, 11, 18, 12);

/** An edit of an ignored file, its line breaks those the file holds. */
const ENV: UnsavedEdit = { path: ".env", text: "SECRET=2\r\nOTHER=비밀\r\n", read: "a".repeat(64) };
/** An edit of another file of the same work item. */
const README: UnsavedEdit = { path: "docs/README.md", text: "# Read me\n\nNew words.\n", read: "b".repeat(64) };

/** The path of a work item's file in a run folder. */
const fileOf = (runDir: string, id: number): string => join(runDir, UNSAVED_EDITS_FOLDER, `${String(id)}.json`);

describe("the store of the unsaved edits", () => {
  it("reads an absent folder as no edit, writes each work item's edit into a file of its own holding H1's fields, readable by the person alone, replaces it whole whatever path it held, and a store started on the same run folder reads the same edits (H1, H4)", () => {
    const runDir = runFolder();
    const store = new UnsavedEditStore(runDir, () => NOON);
    expect(store.get(7)).toBeNull();
    expect(store.pathOf(7)).toBeNull();
    expect(store.workItemIds()).toEqual([]);
    expect(existsSync(join(runDir, UNSAVED_EDITS_FOLDER))).toBe(false);
    store.keep(7, ENV);
    store.keep(8, README);
    expect(JSON.parse(readFileSync(fileOf(runDir, 7), "utf8"))).toEqual(ENV);
    expect(statSync(fileOf(runDir, 7)).mode & 0o777).toBe(0o600);
    expect(store.get(7)).toEqual(ENV);
    expect(store.pathOf(8)).toBe("docs/README.md");
    store.keep(7, README);
    expect(JSON.parse(readFileSync(fileOf(runDir, 7), "utf8"))).toEqual(README);
    expect(readdirSync(join(runDir, UNSAVED_EDITS_FOLDER)).sort()).toEqual(["7.json", "8.json"]);
    const again = new UnsavedEditStore(runDir, () => NOON);
    expect(again.workItemIds().sort()).toEqual([7, 8]);
    expect(again.get(7)).toEqual(README);
    expect(again.pathOf(8)).toBe("docs/README.md");
    expect(again.setAside()).toEqual([]);
  });

  it("lets a work item's edit go with its file and says whether it held one, and a store started after reads none (H4)", () => {
    const runDir = runFolder();
    const store = new UnsavedEditStore(runDir, () => NOON);
    store.keep(7, ENV);
    store.keep(8, README);
    expect(store.drop(7)).toBe(true);
    expect(store.drop(7)).toBe(false);
    expect(store.drop(9)).toBe(false);
    expect(store.get(7)).toBeNull();
    expect(existsSync(fileOf(runDir, 7))).toBe(false);
    expect(new UnsavedEditStore(runDir).workItemIds()).toEqual([8]);
  });

  it("refuses a hand-over whose write fails, with what refused it, and the file and the store hold the earlier edit whole with no partial file beside it (U9, U14)", () => {
    const runDir = runFolder();
    const store = new UnsavedEditStore(runDir, () => NOON);
    store.keep(7, ENV);
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    chmodSync(folder, 0o500);
    cleanups.push(() => chmodSync(folder, 0o700));
    expect(() => store.keep(7, README)).toThrow(/EACCES/u);
    expect(store.get(7)).toEqual(ENV);
    expect(store.pathOf(7)).toBe(".env");
    expect(() => store.keep(8, README)).toThrow(/EACCES/u);
    expect(store.pathOf(8)).toBeNull();
    chmodSync(folder, 0o700);
    expect(readdirSync(folder)).toEqual(["7.json"]);
    expect(JSON.parse(readFileSync(fileOf(runDir, 7), "utf8"))).toEqual(ENV);
  });

  it("keeps aside a file that holds no JSON, and one whose shape this build does not read, as <work item id>-unread-<UTC time>.json, holds no edit of its work item, says where the file went in its log and to a person, the work item by its title where it is given one, and reads the other work items' files (U15)", () => {
    const runDir = runFolder();
    const said = logged();
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    mkdirSync(folder);
    const unread: Record<number, string> = {
      1: "{ not json",
      2: JSON.stringify([ENV]),
      3: JSON.stringify({ ...ENV, message: "A later build's field" }),
      4: JSON.stringify({ path: ".env", text: "SECRET=2\n" }),
      5: JSON.stringify({ ...ENV, path: "" }),
      6: JSON.stringify({ ...ENV, read: null }),
    };
    for (const [id, text] of Object.entries(unread)) writeFileSync(join(folder, `${id}.json`), text);
    writeFileSync(join(folder, "7.json"), JSON.stringify(README));
    const store = new UnsavedEditStore(runDir, () => NOON, (id) => (id === 2 ? "Fix the login" : undefined));
    expect(store.workItemIds()).toEqual([7]);
    for (const id of [1, 2, 3, 4, 5, 6]) expect(store.get(id), unread[id]).toBeNull();
    const kept = [1, 2, 3, 4, 5, 6].map((id) => join(folder, `${String(id)}-unread-20261218T120000Z.json`));
    expect(store.setAside().map(({ keptAs }) => keptAs)).toEqual(kept);
    expect(readFileSync(kept[0]!, "utf8")).toBe("{ not json");
    expect(readdirSync(folder).sort()).toEqual([...kept.map((path) => path.slice(folder.length + 1)), "7.json"].sort());
    expect(said[0]).toBe(`Owlery could not read the unsaved edit of work item 1, so it kept the file as ${kept[0]!} and started with no unsaved edit of it. Nothing in that file was changed.`);
    expect(said[1]).toBe(`Owlery could not read the unsaved edit of the work item "Fix the login", so it kept the file as ${kept[1]!} and started with no unsaved edit of it. Nothing in that file was changed.`);
    expect(store.setAside().map(({ says }) => says)).toEqual(said);
    expect(said).toHaveLength(6);
    // A store started after reads the kept-aside files as no work item's, and writes a new edit of the work item beside them.
    const again = new UnsavedEditStore(runDir, () => NOON);
    expect(again.workItemIds()).toEqual([7]);
    again.keep(1, ENV);
    expect(again.get(1)).toEqual(ENV);
    expect(readFileSync(kept[0]!, "utf8")).toBe("{ not json");
  });

  it("reads no file whose name is no work item's, the partial file of a write the daemon's end cut among them, and leaves each as it stands (U14)", () => {
    const runDir = runFolder();
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    mkdirSync(folder);
    const others = ["7.json.4242", "07.json", "notes.txt", "0.json", "7-unread-20261205T120000Z.json"];
    for (const name of others) writeFileSync(join(folder, name), JSON.stringify(ENV));
    const said = logged();
    const store = new UnsavedEditStore(runDir, () => NOON);
    expect(store.workItemIds()).toEqual([]);
    expect(said).toEqual([]);
    expect(readdirSync(folder).sort()).toEqual([...others].sort());
  });

  it("gives no edit where the work item's file no longer stands or no longer reads", () => {
    const runDir = runFolder();
    const store = new UnsavedEditStore(runDir, () => NOON);
    store.keep(7, ENV);
    store.keep(8, README);
    writeFileSync(fileOf(runDir, 7), "{ not json");
    expect(store.get(7)).toBeNull();
    expect(store.get(8)).toEqual(README);
    removeFolder(join(runDir, UNSAVED_EDITS_FOLDER));
    expect(store.get(8)).toBeNull();
  });

  it("where a file it cannot read cannot be moved aside either, holds no edit of its work item, keeps that work item's next edit in memory alone and never writes over or removes the file", () => {
    const runDir = runFolder();
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    mkdirSync(folder);
    writeFileSync(join(folder, "7.json"), "{ not json");
    writeFileSync(join(folder, "8.json"), JSON.stringify(README));
    chmodSync(folder, 0o500);
    cleanups.push(() => chmodSync(folder, 0o700));
    const said = logged();
    const store = new UnsavedEditStore(runDir, () => NOON);
    expect(store.workItemIds()).toEqual([8]);
    const says = `Owlery could not read the unsaved edit of work item 7 at ${join(folder, "7.json")}, nor move it aside. The file stays as it is, and no unsaved edit of the work item is kept once the daemon stops.`;
    expect(store.setAside()).toEqual([{ refused: join(folder, "7.json"), keptAs: null, partly: false, says }]);
    expect(said).toHaveLength(1);
    expect(said[0]?.startsWith(`${says} The move failed: EACCES`)).toBe(true);
    chmodSync(folder, 0o700);
    store.keep(7, ENV);
    expect(store.get(7)).toEqual(ENV);
    expect(store.drop(7)).toBe(true);
    expect(readFileSync(join(folder, "7.json"), "utf8")).toBe("{ not json");
  });

  it("keeps the edits in memory alone where it is given no run folder, and where the run folder's place of the store is no folder it can read", () => {
    const store = new UnsavedEditStore(undefined, () => NOON);
    store.keep(7, ENV);
    expect(store.get(7)).toEqual(ENV);
    expect(store.drop(7)).toBe(true);
    const runDir = runFolder();
    writeFileSync(join(runDir, UNSAVED_EDITS_FOLDER), "a file where the folder stands");
    const said = logged();
    const blocked = new UnsavedEditStore(runDir, () => NOON);
    blocked.keep(7, README);
    expect(blocked.get(7)).toEqual(README);
    expect(readFileSync(join(runDir, UNSAVED_EDITS_FOLDER), "utf8")).toBe("a file where the folder stands");
    expect(said).toHaveLength(1);
    const at = join(runDir, UNSAVED_EDITS_FOLDER);
    const says = `Owlery could not read its unsaved edits in ${at}. The folder stays as it is, and no unsaved edit is kept once the daemon stops.`;
    expect(blocked.setAside()).toEqual([{ refused: at, keptAs: null, partly: false, says }]);
    expect(said[0]?.startsWith(`${says} The read failed: ENOTDIR`)).toBe(true);
  });
});
