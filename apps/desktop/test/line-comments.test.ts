// layer: logic
// The store of the person's pending line comments
// (`src/daemon/line-comments.ts`): `line-comments.json` of the daemon's run
// folder, which outlives the daemon: what it keeps of each comment, the ids
// it gives within a work item, an edit, a removal, the comments a send lets
// go, a deleted work item's comments, a write that fails, and a file it
// cannot read kept aside (design H1, acceptance rows 4, 5 and 12).
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type CommentFields, LINE_COMMENTS_FILE, LineCommentStore } from "../src/daemon/line-comments";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-line-comments-"));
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

/** The 2026-12-05 12:00 UTC the cases' stores start at. */
const NOON = Date.UTC(2026, 11, 5, 12);
const C = "c".repeat(40);

/** A comment on the new side's lines 2 and 3 of a commit, a removed line between them, the words Korean. */
const SPAN: CommentFields = {
  source: { kind: "commit", commit: C },
  path: "src/greet.ts",
  side: "new",
  first: 2,
  last: 3,
  sides: { from: { commit: "a".repeat(40) }, to: { commit: C } },
  lines: [
    { kind: "added", text: "one", old: null, new: 2 },
    { kind: "removed", text: "gone", old: 2, new: null },
    { kind: "context", text: "둘", old: 3, new: 3, noNewline: true },
  ],
  text: "이 두 줄을 합쳐 주세요.",
};

/** A comment on one old line of the changes not staged. */
const OLD: CommentFields = { source: { kind: "unstaged" }, path: "README.md", side: "old", first: 9, last: 9, sides: { from: "index", to: "worktree" }, lines: [{ kind: "removed", text: "The old line\r", old: 9, new: null }], text: "Keep it." };

const fileOf = (runDir: string): unknown => JSON.parse(readFileSync(join(runDir, LINE_COMMENTS_FILE), "utf8"));

describe("the store of pending line comments", () => {
  it("reads a missing file as no comments, writes each work item's comments whole into line-comments.json with the fields H1 names, and a store started on the same run folder reads the same comments in the same order (acceptance row 5)", () => {
    const runDir = runFolder();
    let now = NOON;
    const store = new LineCommentStore(runDir, () => now);
    expect(store.list(7)).toEqual([]);
    expect(store.count(7)).toBe(0);
    expect(existsSync(join(runDir, LINE_COMMENTS_FILE))).toBe(false);
    const first = store.add(7, SPAN);
    now += 1000;
    const second = store.add(7, OLD);
    const other = store.add(8, OLD);
    expect([first, second, other]).toEqual([
      { id: 1, ...SPAN, at: NOON, edited: null },
      { id: 2, ...OLD, at: NOON + 1000, edited: null },
      { id: 1, ...OLD, at: NOON + 1000, edited: null },
    ]);
    expect(store.count(7)).toBe(2);
    expect(fileOf(runDir)).toEqual({ workItems: { "7": { next: 3, comments: [first, second] }, "8": { next: 2, comments: [other] } } });
    const again = new LineCommentStore(runDir);
    expect(again.list(7)).toEqual([first, second]);
    expect(again.list(8)).toEqual([other]);
    expect(again.setAside()).toBeNull();
  });

  it("edits a comment's words with the daemon's clock, removes one, and refuses both for a comment it does not hold, so an id is given once within a work item, before and after a start (acceptance row 4)", () => {
    const runDir = runFolder();
    let now = NOON;
    const store = new LineCommentStore(runDir, () => now);
    store.add(7, SPAN);
    store.add(7, OLD);
    now += 5000;
    expect(store.edit(7, 1, "Merge the two lines.")).toEqual({ id: 1, ...SPAN, text: "Merge the two lines.", at: NOON, edited: NOON + 5000 });
    expect(store.edit(7, 3, "None.")).toBeNull();
    expect(store.edit(9, 1, "None.")).toBeNull();
    expect(store.remove(7, 2)).toBe(true);
    expect(store.remove(7, 2)).toBe(false);
    expect(store.remove(9, 1)).toBe(false);
    expect(store.list(7).map(({ id, text }) => [id, text])).toEqual([[1, "Merge the two lines."]]);
    expect(store.add(7, OLD).id).toBe(3);
    expect(new LineCommentStore(runDir).add(7, OLD).id).toBe(4);
  });

  it("lets go the comments a send wrote and keeps the rest, and drops a deleted work item's comments whole, ids and all (acceptance row 12)", () => {
    const runDir = runFolder();
    const store = new LineCommentStore(runDir, () => NOON);
    store.add(7, SPAN);
    store.add(7, OLD);
    store.add(7, SPAN);
    store.add(8, OLD);
    store.release(7, [1, 3]);
    expect(store.list(7).map(({ id }) => id)).toEqual([2]);
    store.release(7, [2]);
    expect(store.count(7)).toBe(0);
    expect(store.add(7, OLD).id).toBe(4);
    store.drop([7, 9]);
    expect(store.list(7)).toEqual([]);
    expect(store.list(8).map(({ id }) => id)).toEqual([1]);
    expect(fileOf(runDir)).toEqual({ workItems: { "8": { next: 2, comments: [{ id: 1, ...OLD, at: NOON, edited: null }] } } });
    expect(store.add(7, OLD).id).toBe(1);
  });

  it("refuses a change whose write fails, with what refused it, and keeps the comments it held", () => {
    const runDir = runFolder();
    const store = new LineCommentStore(runDir, () => NOON);
    store.add(7, SPAN);
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    expect(() => store.add(7, OLD)).toThrow(/EACCES/u);
    expect(() => store.edit(7, 1, "Other words.")).toThrow(/EACCES/u);
    expect(() => store.remove(7, 1)).toThrow(/EACCES/u);
    expect(store.list(7)).toEqual([{ id: 1, ...SPAN, at: NOON, edited: null }]);
    chmodSync(runDir, 0o700);
    expect(store.add(7, OLD).id).toBe(2);
  });

  it("keeps aside a file that holds no JSON, and one whose shape or one of whose comments this build does not read, as line-comments-unread-<UTC time>.json, starts with no comments, and says where the file went in its log and to a person (acceptance row 5)", () => {
    const runDir = runFolder();
    const said = logged();
    const at = (name: string): string => join(runDir, name);
    writeFileSync(at(LINE_COMMENTS_FILE), "{ not json");
    const first = new LineCommentStore(runDir, () => NOON);
    expect(first.list(7)).toEqual([]);
    expect(first.setAside()).toMatchObject({ refused: at(LINE_COMMENTS_FILE), keptAs: at("line-comments-unread-20261205T120000Z.json"), partly: false });
    expect(readFileSync(at("line-comments-unread-20261205T120000Z.json"), "utf8")).toBe("{ not json");
    const unreadComment = { workItems: { "7": { next: 2, comments: [{ id: 1, ...SPAN, side: "middle", at: NOON, edited: null }] } } };
    const backwards = { workItems: { "7": { next: 2, comments: [{ id: 1, ...SPAN, first: 3, last: 2, at: NOON, edited: null }] } } };
    const unread = [JSON.stringify({ workItems: [] }), JSON.stringify({ workItems: { x: { next: 1, comments: [] } } }), JSON.stringify({ workItems: { "7": { next: 0, comments: [] } } }), JSON.stringify(unreadComment), JSON.stringify(backwards)];
    for (const text of unread) {
      writeFileSync(at(LINE_COMMENTS_FILE), text);
      expect(new LineCommentStore(runDir, () => NOON).list(7), text).toEqual([]);
    }
    expect(readdirSync(runDir).sort()).toEqual(["line-comments-unread-20261205T120000Z-2.json", "line-comments-unread-20261205T120000Z-3.json", "line-comments-unread-20261205T120000Z-4.json", "line-comments-unread-20261205T120000Z-5.json", "line-comments-unread-20261205T120000Z-6.json", "line-comments-unread-20261205T120000Z.json"]);
    expect(said[0]).toBe(`Owlery could not read its list of pending comments, so it kept the file as ${at("line-comments-unread-20261205T120000Z.json")} and started with none. Nothing in that file was changed.`);
    expect(first.setAside()?.says).toBe(said[0]);
    expect(said).toHaveLength(6);
  });

  it("keeps its comments in memory alone where a file it could not read cannot be moved, writes nothing over it, and says so", () => {
    const runDir = runFolder();
    const said = logged();
    const file = join(runDir, LINE_COMMENTS_FILE);
    writeFileSync(file, "{ not json");
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const store = new LineCommentStore(runDir, () => NOON);
    const says = `Owlery could not read its list of pending comments at ${file}, nor move it aside. The file stays as it is, and no change to the pending comments is kept once the daemon stops.`;
    expect(store.setAside()).toEqual({ refused: file, keptAs: null, partly: false, says });
    expect(said).toEqual([expect.stringMatching(/^.* The move failed: EACCES/u) as unknown]);
    expect(said[0]?.startsWith(says)).toBe(true);
    // The folder takes a write again, so a write the store tried would go over the file.
    chmodSync(runDir, 0o700);
    expect(store.add(7, SPAN).id).toBe(1);
    expect(store.count(7)).toBe(1);
    expect(readFileSync(file, "utf8")).toBe("{ not json");
  });

  it("reads a file whose comments it reads, in the order of their ids, a `next` past every id among them, and a comment's `noNewline` kept as written", () => {
    const runDir = runFolder();
    const kept = { id: 4, ...SPAN, at: NOON, edited: NOON + 1 };
    const earlier = { id: 2, ...OLD, at: NOON, edited: null };
    writeFileSync(join(runDir, LINE_COMMENTS_FILE), JSON.stringify({ workItems: { "7": { next: 2, comments: [kept, earlier] } } }));
    const store = new LineCommentStore(runDir, () => NOON);
    expect(store.list(7)).toEqual([earlier, kept]);
    expect(store.add(7, OLD).id).toBe(5);
  });

  it("keeps the comments in memory alone where it is given no run folder", () => {
    const store = new LineCommentStore(undefined, () => NOON);
    expect(store.add(7, SPAN).id).toBe(1);
    expect(store.list(7)).toHaveLength(1);
    expect(store.setAside()).toBeNull();
  });
});
