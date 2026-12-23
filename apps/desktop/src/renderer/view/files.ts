// The Files tab of a work item's view, apart from the page that draws it:
// the sentence of its bar, the words of an entry's mark, the rows its tree
// shows of the folders it holds open, where the keyboard and a press take a
// row, the words of a file it does not draw, the sentence that says the file
// differs from the side its line was read at, what it says in place of
// what it asked where the daemon refused, and the key whose change reads the
// tab again. Like every module of this folder,
// it draws nothing.
import type { DiffHunk, DiffSide } from "../../shared/protocol-diff";
import type { FolderEntry, WorktreeFileRead } from "../../shared/protocol-files";
import type { SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { changesKey } from "./diff";
import { shortCommit } from "./words";

/** The label of the Files tab, which stands after the Changes tab and before the panes' tabs. */
export const FILES_TAB = "Files";

/** The label of the act that opens a file in the Files tab, from a changed file of the view's right column, from a file of the Changes tab and from a finding's file. */
export const OPEN_FILE = "Open file";

/** What a folder's place says until the daemon answers its entries. */
export const FOLDER_READING = "Reading.";

/** What the file's place says until the daemon answers its text. */
export const FILE_READING = "Reading the file.";

/** What the tab says in place of its tree where the daemon does not know the Files tab's reads (`frame/design.md` of #180, S9). */
export const FILES_UNKNOWN_SAYS = `Owlery's background process is from an earlier build and does not read a worktree's files. Choose "Restart Daemon…" from the menu to bring the Files tab's reads.`;

/** What the tab says in place of what it asked where the daemon refused it: the daemon's own sentence, or, where the daemon does not know the request, that a restart brings the Files tab's reads. */
export function filesRefusalSays(refusal: { message: string; unknown?: true }): string {
  return refusal.unknown === true ? FILES_UNKNOWN_SAYS : refusal.message;
}

/**
 * The sentence of the tab's bar: the commit the marks are read against, as
 * the daemon's answer for the worktree's top names it, and whether it is the
 * commit the branch started from or the one it last shares with its base
 * branch; or that nothing is marked and why. Null until the top answers.
 */
export function marksSays(from: string | null | undefined, workItem: Pick<WorkItem, "baseCommit" | "baseBranch">): string | null {
  if (from === undefined) return null;
  if (from === null) return "Nothing is marked: the work item records no base commit, or the commit its branch last shares with its base cannot be read.";
  const commit = `\`${shortCommit(from)}\``;
  if (workItem.baseBranch === null) return `Marked against ${commit}, the work item's base commit. No base branch is recorded.`;
  if (from === workItem.baseCommit) return `Marked against ${commit}, the commit the branch started from.`;
  return `Marked against ${commit}, the commit the branch last shares with \`${workItem.baseBranch}\`.`;
}

/**
 * The key of what the tab shows that the lists can move: what the Changes
 * tab's key holds (./diff, `changesKey`), and the daemon's reason that the
 * work item is held, which changes where the worktree's folder went or came
 * back, though its head and its changes stand as they were. The tab reads its
 * open folders and its file again where the key moves. A daemon of an earlier
 * build sends no reason, and the key then moves as `changesKey` does.
 */
export function filesKey(workItem: WorkItem, sessions: readonly SessionInfo[]): string {
  return JSON.stringify([changesKey(workItem, sessions), workItem.handHeld ?? null]);
}

/** The letter of an entry's mark after its name and the word a screen reader says for it, or null for an entry that carries no letter: a folder that holds a change is marked by its ink, and an entry no change touches carries none. */
export function changeMark(change: FolderEntry["change"]): { letter: string; word: string } | null {
  if (change === "added") return { letter: "A", word: "added" };
  if (change === "modified") return { letter: "M", word: "changed" };
  if (change === "deleted") return { letter: "D", word: "deleted" };
  return null;
}

/** The path of an entry of the folder at `folder`, "" being the worktree's top. */
export function entryPath(folder: string, name: string): string {
  return folder === "" ? name : `${folder}/${name}`;
}

/** Whether an entry opens as a folder: a folder git does not ignore. An ignored folder and a repository inside the worktree do not open (S2). */
export function opensAsFolder(entry: FolderEntry): boolean {
  return entry.kind === "folder" && !entry.ignored;
}

/** Whether an entry opens as a file in the tab's file place: a file or a link, ignored or not, and one deleted since the base, whose place says the worktree holds no file there. */
export function opensAsFile(entry: FolderEntry): boolean {
  return entry.kind === "file" || entry.kind === "link";
}

/** A folder the tab holds: whether it is open, and its entries as the daemon last answered them or the refusal of its last read, both null until the first answer. */
export interface FolderShown {
  open: boolean;
  entries: readonly FolderEntry[] | null;
  refusal: string | null;
}

/** One row of the tree: an entry at its depth from the top, with whether it is open where it opens as a folder and null otherwise; or, under an open folder, the place that says it is read or why it was refused. */
export type TreeRow = { kind: "entry"; path: string; depth: number; entry: FolderEntry; open: boolean | null } | { kind: "reading" | "refused"; path: string; depth: number; says: string };

/** The rows the tree shows, in order: the top folder's entries, each open folder's under it, and under a folder that has not answered or was refused, its place that says so. The top's own place stands at depth 0. */
export function treeRows(folders: ReadonlyMap<string, FolderShown>): TreeRow[] {
  const rows: TreeRow[] = [];
  const walk = (folder: string, depth: number): void => {
    const shown = folders.get(folder);
    if (shown === undefined) return;
    if (shown.refusal !== null && shown.entries === null) {
      rows.push({ kind: "refused", path: folder, depth, says: shown.refusal });
      return;
    }
    if (shown.entries === null) {
      rows.push({ kind: "reading", path: folder, depth, says: FOLDER_READING });
      return;
    }
    for (const entry of shown.entries) {
      const path = entryPath(folder, entry.name);
      const open = opensAsFolder(entry) ? folders.get(path)?.open === true : null;
      rows.push({ kind: "entry", path, depth, entry, open });
      if (open === true) walk(path, depth + 1);
    }
  };
  walk("", 0);
  return rows;
}

/** What a key or a press on a row of the tree does: move the keyboard to a row, open or close a folder, or open a file. */
export type TreeAct = { do: "focus" | "open" | "close" | "file"; path: string };

/** The keys of the tree. */
export type TreeKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Enter";

/**
 * What a key does on the entry's row at `path` (S1): ↑ and ↓ move to the
 * entry's row before or after it; → opens a closed folder and moves into an
 * open one; ← closes an open folder and otherwise moves to the folder that
 * holds the entry; Return opens a closed folder and a file. Null where the key
 * does nothing there.
 */
export function treeKey(rows: readonly TreeRow[], path: string, key: TreeKey): TreeAct | null {
  const at = rows.findIndex((row) => row.kind === "entry" && row.path === path);
  const row = rows[at];
  if (row === undefined || row.kind !== "entry") return null;
  const entryAt = (from: number, step: 1 | -1): TreeAct | null => {
    for (let index = from + step; index >= 0 && index < rows.length; index += step) {
      const each = rows[index]!;
      if (each.kind === "entry") return { do: "focus", path: each.path };
    }
    return null;
  };
  switch (key) {
    case "ArrowDown":
      return entryAt(at, 1);
    case "ArrowUp":
      return entryAt(at, -1);
    case "ArrowRight":
      if (row.open === false) return { do: "open", path };
      if (row.open === true) {
        const inside = rows[at + 1];
        return inside?.kind === "entry" && inside.depth > row.depth ? { do: "focus", path: inside.path } : null;
      }
      return null;
    case "ArrowLeft":
      if (row.open === true) return { do: "close", path };
      // An entry below the top stands in a folder, whose path is its own up to its last slash.
      return row.depth > 0 ? { do: "focus", path: path.slice(0, path.lastIndexOf("/")) } : null;
    case "Enter":
      if (row.open === false) return { do: "open", path };
      return opensAsFile(row.entry) ? { do: "file", path } : null;
  }
}

/** What a press of the entry's row does: it opens or closes a folder and opens a file, and does nothing on an ignored folder or a repository. */
export function treePress(row: Extract<TreeRow, { kind: "entry" }>): TreeAct | null {
  if (row.open !== null) return { do: row.open ? "close" : "open", path: row.path };
  return opensAsFile(row.entry) ? { do: "file", path: row.path } : null;
}

/** What the file's place says where it draws no text: a binary file, a file past the daemon's bound, a link with the path it names, or no file at the path now. Null where the read holds the text. */
export function fileNotDrawnSays(path: string, read: WorktreeFileRead): string | null {
  if (read.text !== null) return null;
  if (read.link !== null) return `\`${path}\` is a link to \`${read.link}\`, so the tab draws no lines of it.`;
  if (read.binary) return `\`${path}\` is binary, so the tab draws no lines of it.`;
  if (read.tooLarge) return `\`${path}\` is too large to draw here. Open it in your editor.`;
  return `The worktree holds no file at \`${path}\` now: the work item deleted it, or it went after the folder was read.`;
}

/** The side a line was read at, as the file's head names it. */
function sideSays(side: DiffSide): string {
  if (side === "index") return "in the index";
  if (side === "worktree") return "in the worktree";
  return "commit" in side ? `at \`${shortCommit(side.commit)}\`` : `in the turn's snapshot \`${shortCommit(side.tree)}\``;
}

/** The sentence of the file's head where the worktree's file differs from the file the side it was opened from holds at its path, or holds none there, or where a file past the daemon's bound was opened at a line read at a side, which the daemon does not compare: where its line was read, and that the line may stand elsewhere now. Null where the read says the two are the same or compared none for another cause. */
export function differsSays(since: DiffSide | null, differs: boolean | null, line: boolean, pastBound = false): string | null {
  if (since === null) return null;
  if (pastBound && line && since !== "worktree") return `The line was read ${sideSays(since)}, and Owlery compares no file this large with that one, so the line may stand elsewhere now.`;
  if (differs !== true) return null;
  if (!line) return `The worktree's file differs from the one ${sideSays(since)}.`;
  return `The line was read ${sideSays(since)}, and the worktree's file differs from that one, so the line may stand elsewhere now.`;
}

/**
 * The line of the new side that "Open file" on a file of the Changes tab
 * opens at, from the file's hunks and `at`, the place from 0 among the
 * drawing's rows, a hunk's head and each line, where the person's selection
 * starts, or null where none stands in that drawing. A line of the new side
 * is the line itself; a removed line, which the new side does not hold, and
 * a hunk's head take the first line after it that the new side holds, and
 * where none follows, the last one before it. Without a selection it is the
 * first line of the new side that the hunks draw. Null where the hunks draw
 * no line of the new side.
 */
export function lineOpenedAt(hunks: readonly DiffHunk[], at: number | null): number | null {
  const rows = hunks.flatMap((hunk) => [null, ...hunk.lines.map((line) => line.new)]);
  if (at === null) return rows.find((row) => row !== null) ?? null;
  return rows.slice(at).find((row) => row !== null) ?? rows.slice(0, at).reverse().find((row) => row !== null) ?? null;
}
