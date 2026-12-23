// layer: logic
// The Files tab apart from the page (`src/renderer/view/files.ts`): the
// sentence of its bar, an entry's mark, the rows its tree shows of the
// folders it holds, where a key and a press take a row, the words of a file
// it does not draw, the sentence of a file that differs from the side its
// line was read at, and what it says where the daemon refused or does not
// know its reads, the line "Open file" on a file of the Changes tab opens at,
// and the key whose change reads the tab again.
import { describe, expect, it } from "vitest";
import type { DiffHunk, DiffLine } from "../src/shared/protocol-diff";
import type { FolderEntry } from "../src/shared/protocol-files";
import { changeMark, differsSays, FILES_UNKNOWN_SAYS, fileNotDrawnSays, filesKey, filesRefusalSays, type FolderShown, lineOpenedAt, marksSays, type TreeRow, treeKey, treePress, treeRows } from "../src/renderer/view/files";
import { LOGIN, session } from "./view-fixtures";

const BASE = "1111111aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHARED = "2222222bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

const folder = (name: string, change: FolderEntry["change"] = null, ignored = false): FolderEntry => ({ name, kind: "folder", ignored, change });
const file = (name: string, change: FolderEntry["change"] = null, ignored = false): FolderEntry => ({ name, kind: "file", ignored, change });
const shown = (entries: FolderEntry[] | null, refusal: string | null = null): FolderShown => ({ open: true, entries, refusal });

/** The tree of a worktree whose top holds `src`, open, an ignored `node_modules`, a repository and two files, and whose `src` holds a folder `deep`, open, and a file. */
const TREE = new Map<string, FolderShown>([
  ["", shown([folder("node_modules", null, true), { name: "nested", kind: "repository", ignored: false, change: null }, folder("src", "holds"), file(".env", null, true), file("gone.txt", "deleted")])],
  ["src", shown([folder("deep", "holds"), folder("empty"), file("한국어.txt", "added")])],
  ["src/deep", shown([file("a.txt", "modified")])],
]);

/** The rows of a tree as their paths, each with its kind and its depth. */
const paths = (rows: TreeRow[]): string[] => rows.map((row) => `${row.kind === "entry" ? "" : `${row.kind} `}${row.path}@${String(row.depth)}`);

describe("the Files tab's bar and marks", () => {
  it("says which commit the marks are read against: the base commit where no base branch is recorded, the commit the branch started from, or the one it last shares with its base branch, and nothing until the top answers", () => {
    expect(marksSays(undefined, { baseCommit: BASE, baseBranch: "main" })).toBeNull();
    expect(marksSays(BASE, { baseCommit: BASE, baseBranch: null })).toBe("Marked against `1111111`, the work item's base commit. No base branch is recorded.");
    expect(marksSays(BASE, { baseCommit: BASE, baseBranch: "main" })).toBe("Marked against `1111111`, the commit the branch started from.");
    expect(marksSays(SHARED, { baseCommit: BASE, baseBranch: "main" })).toBe("Marked against `2222222`, the commit the branch last shares with `main`.");
  });

  it("says that nothing is marked and why where the daemon read no commit to mark against (scenario 2)", () => {
    expect(marksSays(null, { baseCommit: null, baseBranch: null })).toBe("Nothing is marked: the work item records no base commit, or the commit its branch last shares with its base cannot be read.");
  });

  it("marks a file added, changed or deleted with its letter and the word a screen reader says, and gives a folder that holds a change and an unchanged entry no letter", () => {
    expect([changeMark("added"), changeMark("modified"), changeMark("deleted"), changeMark("holds"), changeMark(null)]).toEqual([{ letter: "A", word: "added" }, { letter: "M", word: "changed" }, { letter: "D", word: "deleted" }, null, null]);
  });
});

describe("the Files tab's tree", () => {
  it("shows the top's entries with each open folder's under it at its depth, and an ignored folder and a repository as entries that do not open (scenarios 1 and 2)", () => {
    const rows = treeRows(TREE);
    expect(paths(rows)).toEqual(["node_modules@0", "nested@0", "src@0", "src/deep@1", "src/deep/a.txt@2", "src/empty@1", "src/한국어.txt@1", ".env@0", "gone.txt@0"]);
    expect(rows.map((row) => (row.kind === "entry" ? row.open : "not an entry"))).toEqual([null, null, true, true, null, false, null, null, null]);
  });

  it("says under an open folder that it is read until its entries answer, and its refusal in their place, and the top's refusal in place of the whole tree (scenarios 9 and 10)", () => {
    const reading = new Map([...TREE, ["src/empty", shown(null)]]);
    expect(paths(treeRows(reading))).toContain("reading src/empty@2");
    const refused = new Map([...TREE, ["src/empty", shown(null, "The folder is gone.")]]);
    expect(treeRows(refused).find((row) => row.kind === "refused")).toEqual({ kind: "refused", path: "src/empty", depth: 2, says: "The folder is gone." });
    expect(treeRows(new Map([["", shown(null, FILES_UNKNOWN_SAYS)]]))).toEqual([{ kind: "refused", path: "", depth: 0, says: FILES_UNKNOWN_SAYS }]);
    expect(treeRows(new Map())).toEqual([]);
  });

  it("moves the keyboard with the arrows between the entries' rows, past a place that is read, opens and enters a folder with the right arrow, and closes it or goes to the folder that holds the entry with the left (scenario 1)", () => {
    const rows = treeRows(new Map([...TREE, ["src/empty", shown(null)]]));
    expect(treeKey(rows, "src/empty", "ArrowDown")).toEqual({ do: "focus", path: "src/한국어.txt" });
    expect(treeKey(rows, "src/한국어.txt", "ArrowUp")).toEqual({ do: "focus", path: "src/empty" });
    expect(treeKey(rows, "node_modules", "ArrowUp")).toBeNull();
    expect(treeKey(rows, "gone.txt", "ArrowDown")).toBeNull();
    const closed = treeRows(TREE);
    expect(treeKey(closed, "src/empty", "ArrowRight")).toEqual({ do: "open", path: "src/empty" });
    expect(treeKey(closed, "src", "ArrowRight")).toEqual({ do: "focus", path: "src/deep" });
    expect(treeKey(closed, "src/한국어.txt", "ArrowRight")).toBeNull();
    expect(treeKey(closed, "src", "ArrowLeft")).toEqual({ do: "close", path: "src" });
    expect(treeKey(closed, "src/deep/a.txt", "ArrowLeft")).toEqual({ do: "focus", path: "src/deep" });
    expect(treeKey(closed, "gone.txt", "ArrowLeft")).toBeNull();
    expect(treeKey(closed, "no/such/path", "ArrowDown")).toBeNull();
    // An open folder with no entries has nothing to go into, and its next row is no entry of it.
    expect(treeKey(treeRows(new Map([...TREE, ["src/empty", shown([])]])), "src/empty", "ArrowRight")).toBeNull();
  });

  it("opens a closed folder and a file with Return, and does nothing with it on an open folder, an ignored folder or a repository (scenario 1)", () => {
    const rows = treeRows(TREE);
    expect(treeKey(rows, "src/empty", "Enter")).toEqual({ do: "open", path: "src/empty" });
    expect(treeKey(rows, ".env", "Enter")).toEqual({ do: "file", path: ".env" });
    expect(treeKey(rows, "gone.txt", "Enter")).toEqual({ do: "file", path: "gone.txt" });
    expect([treeKey(rows, "src", "Enter"), treeKey(rows, "node_modules", "Enter"), treeKey(rows, "nested", "Enter")]).toEqual([null, null, null]);
  });

  it("opens and closes a folder at a press, opens a file or a link, and does nothing at a press of an ignored folder or a repository (scenarios 1 and 2)", () => {
    const entries = treeRows(TREE).filter((row): row is Extract<TreeRow, { kind: "entry" }> => row.kind === "entry");
    const pressed = (path: string) => treePress(entries.find((row) => row.path === path)!);
    expect([pressed("src"), pressed("src/empty"), pressed(".env")]).toEqual([{ do: "close", path: "src" }, { do: "open", path: "src/empty" }, { do: "file", path: ".env" }]);
    expect(treePress({ kind: "entry", path: "link", depth: 0, entry: { name: "link", kind: "link", ignored: false, change: null }, open: null })).toEqual({ do: "file", path: "link" });
    expect([pressed("node_modules"), pressed("nested")]).toEqual([null, null]);
  });
});

describe("the Files tab's file", () => {
  const read = { text: null, binary: false, tooLarge: false, link: null, differs: null };

  it("names a link with the path it names, a binary file and a file too large, says where the worktree holds no file at the path now, and says nothing of a file it draws (scenario 6)", () => {
    expect(fileNotDrawnSays("src/link", { ...read, link: "../outside.txt" })).toBe("`src/link` is a link to `../outside.txt`, so the tab draws no lines of it.");
    expect(fileNotDrawnSays("image.png", { ...read, binary: true })).toBe("`image.png` is binary, so the tab draws no lines of it.");
    expect(fileNotDrawnSays("big.txt", { ...read, tooLarge: true })).toBe("`big.txt` is too large to draw here. Open it in your editor.");
    expect(fileNotDrawnSays("gone.txt", read)).toBe("The worktree holds no file at `gone.txt` now: the work item deleted it, or it went after the folder was read.");
    expect(fileNotDrawnSays("a.txt", { ...read, text: "" })).toBeNull();
  });

  it("says where the worktree's file differs from the side its line was read at, a commit, the index or a turn's snapshot, and nothing where it does not or no side was named (scenarios 4 and 5)", () => {
    expect(differsSays({ commit: SHARED }, true, true)).toBe("The line was read at `2222222`, and the worktree's file differs from that one, so the line may stand elsewhere now.");
    expect(differsSays("index", true, true)).toBe("The line was read in the index, and the worktree's file differs from that one, so the line may stand elsewhere now.");
    expect(differsSays({ tree: BASE }, true, false)).toBe("The worktree's file differs from the one in the turn's snapshot `1111111`.");
    expect(differsSays("worktree", true, false)).toBe("The worktree's file differs from the one in the worktree.");
    expect([differsSays({ commit: SHARED }, false, true), differsSays({ commit: SHARED }, null, true), differsSays(null, null, true)]).toEqual([null, null, null]);
    expect(differsSays({ commit: SHARED }, null, true, true)).toBe("The line was read at `2222222`, and Owlery compares no file this large with that one, so the line may stand elsewhere now.");
    expect([differsSays({ commit: SHARED }, null, false, true), differsSays("worktree", null, true, true)]).toEqual([null, null]);
  });

  it("says the daemon's refusal as it stands, and where the daemon does not know the Files tab's reads, that a restart of the daemon brings them (scenario 9)", () => {
    expect(filesRefusalSays({ message: "The worktree is gone." })).toBe("The worktree is gone.");
    expect(filesRefusalSays({ message: "Unknown message type readFolder.", unknown: true })).toBe(FILES_UNKNOWN_SAYS);
    expect(FILES_UNKNOWN_SAYS).toContain('"Restart Daemon…"');
  });
});

describe("the key of the Files tab", () => {
  it("moves where the reason that holds the work item changes alone and where the Changes tab's key moves, and only with that key where a daemon of an earlier build sends no reason (#1910, T4)", () => {
    const { handHeld: _handHeld, ...earlier } = LOGIN;
    const working = [session(1, { state: "working", stateSince: 1 })];
    const finished = [session(1, { state: "finished", stateSince: 2 })];
    const free = filesKey({ ...earlier, handHeld: null }, working);
    const gone = filesKey({ ...earlier, handHeld: "The work item's folder is gone." }, working);
    expect(gone).not.toBe(free);
    expect(filesKey({ ...earlier, handHeld: "A session of the work item is working." }, working)).not.toBe(gone);
    expect(filesKey({ ...earlier, handHeld: null }, working)).toBe(free);
    expect(filesKey({ ...earlier, handHeld: null }, finished)).not.toBe(free);
    expect(filesKey({ ...earlier, title: "Another title" }, working)).toBe(filesKey(earlier, working));
    expect(filesKey(earlier, finished)).not.toBe(filesKey(earlier, working));
  });
});

describe("the line a file of the Changes tab opens at", () => {
  const line = (kind: DiffLine["kind"], old: number | null, now: number | null): DiffLine => ({ kind, text: "", old, new: now });
  const hunk = (lines: DiffLine[]): DiffHunk => ({ header: "@@", oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines });
  /** Two hunks, whose rows from 0 are: a head, a context line, a removed line, an added line, a head, a removed line, and a removed line at the file's end. The new side's lines stand at the rows 1, 3 and none after the second head. */
  const HUNKS = [hunk([line("context", 1, 1), line("removed", 2, null), line("added", null, 2)]), hunk([line("removed", 9, null), line("removed", 10, null)])];

  it("opens at the line of the new side where the selection starts, and at the first line of the new side the hunks draw where no selection stands in the drawing (scenario 4)", () => {
    expect(lineOpenedAt(HUNKS, 1)).toBe(1);
    expect(lineOpenedAt(HUNKS, 3)).toBe(2);
    expect(lineOpenedAt(HUNKS, null)).toBe(1);
    expect(lineOpenedAt([hunk([line("removed", 1, null)]), hunk([line("context", 5, 5)])], null)).toBe(5);
  });

  it("takes the first line of the new side after a removed line or a hunk's head, and the last one before it where none follows, and none where the hunks draw no line of the new side (scenario 4)", () => {
    expect(lineOpenedAt(HUNKS, 2)).toBe(2);
    expect(lineOpenedAt(HUNKS, 0)).toBe(1);
    expect(lineOpenedAt(HUNKS, 4)).toBe(2);
    expect(lineOpenedAt(HUNKS, 6)).toBe(2);
    expect([lineOpenedAt([hunk([line("removed", 1, null)])], 1), lineOpenedAt([hunk([line("removed", 1, null)])], null), lineOpenedAt([], null)]).toEqual([null, null, null]);
  });
});
