// The reading of git's unified diff into files, hunks and lines
// (`shared/protocol-diff.ts`): one judgment, of the text
// `diff-reads.ts` has git print with `--no-color`, `--no-renames`, three
// lines of context and the prefixes `a/` and `b/`. It starts no process,
// reads no file and holds no state.
import type { DiffHunk, DiffLine } from "../shared/protocol-diff";

/** One file git's diff printed: its path, whether git printed it as binary, and its hunks. */
export interface DiffTextFile {
  /** From the worktree's top: the path of the side that holds the file, the new side where both do. */
  path: string;
  binary: boolean;
  hunks: DiffHunk[];
}

/** The four numbers of a hunk's `@@` line, a count git leaves out read as 1. */
const HUNK_HEAD = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/u;

/** Git's escapes in a quoted path, each by the letter after the backslash. */
const ESCAPES: Readonly<Record<string, number>> = { a: 7, b: 8, t: 9, n: 10, v: 11, f: 12, r: 13, '"': 34, "\\": 92 };

/**
 * A path as git prints it in a file's head: as it is, or between double
 * quotes, with git's C escapes and each byte past ASCII as three octal
 * digits, read back to its bytes as UTF-8. `rest` is what follows the path.
 */
function pathAt(text: string): { path: string; rest: string } {
  if (!text.startsWith('"')) return { path: text, rest: "" };
  const bytes: number[] = [];
  let at = 1;
  while (at < text.length && text[at] !== '"') {
    const character = text[at]!;
    if (character !== "\\") {
      bytes.push(...Buffer.from(character, "utf8"));
      at += 1;
      continue;
    }
    const octal = /^[0-7]{3}/u.exec(text.slice(at + 1));
    if (octal) {
      bytes.push(Number.parseInt(octal[0], 8));
      at += 4;
    } else {
      bytes.push(ESCAPES[text[at + 1] ?? ""] ?? text.charCodeAt(at + 1));
      at += 2;
    }
  }
  return { path: Buffer.from(bytes).toString("utf8"), rest: text.slice(at + 1) };
}

/** The path a `---` or `+++` line names without its prefix, or null for `/dev/null`. Git ends an unquoted path that holds a space with a tab. */
function sidePath(text: string, prefix: string): string | null {
  if (text === "/dev/null") return null;
  const { path } = text.startsWith('"') ? pathAt(text) : { path: text.endsWith("\t") ? text.slice(0, -1) : text };
  return path.startsWith(prefix) ? path.slice(prefix.length) : path;
}

/**
 * The path a `diff --git` line names, read where no `---` or `+++` line
 * follows it, as for a binary file or a change of mode alone. With renames
 * off both sides name one path, so an unquoted line is `a/<path> b/<path>`
 * and the path is half of what stays once the prefixes and the space go.
 */
function headPath(rest: string): string {
  if (rest.startsWith('"')) return sidePath(pathAt(rest).path, "a/") ?? "";
  const length = (rest.length - "a/ b/".length) / 2;
  return rest.slice("a/".length, "a/".length + length);
}

/**
 * The files git's unified diff holds, in the order git printed them. A file
 * opens at its `diff --git` line, and what git prints before the first, such
 * as `* Unmerged path`, is no file's. A hunk's lines are read by the counts
 * of its `@@` line, so a line of the file that reads like a head is read as
 * the hunk's line. A line with no mark inside a hunk is an empty context
 * line, as git prints one where `diff.suppressBlankEmpty` is set. A file
 * whose kind changed is two files of one path, its deletion and its
 * addition, as git prints it.
 */
export function readDiff(text: string): DiffTextFile[] {
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  const files: DiffTextFile[] = [];
  let file: DiffTextFile | undefined;
  let at = 0;
  while (at < lines.length) {
    const line = lines[at]!;
    at += 1;
    if (line.startsWith("diff --git ")) {
      file = { path: headPath(line.slice("diff --git ".length)), binary: false, hunks: [] };
      files.push(file);
      continue;
    }
    if (file === undefined) continue;
    if (line.startsWith("--- ")) {
      const path = sidePath(line.slice(4), "a/");
      if (path !== null) file.path = path;
    } else if (line.startsWith("+++ ")) {
      const path = sidePath(line.slice(4), "b/");
      if (path !== null) file.path = path;
    } else if (line.startsWith("Binary files ")) {
      file.binary = true;
    } else {
      const head = HUNK_HEAD.exec(line);
      if (head === null) continue;
      const count = (written: string | undefined): number => (written === undefined ? 1 : Number(written));
      const hunk: DiffHunk = { header: line, oldStart: Number(head[1]), oldLines: count(head[2]), newStart: Number(head[3]), newLines: count(head[4]), lines: [] };
      file.hunks.push(hunk);
      let old = hunk.oldStart;
      let next = hunk.newStart;
      let oldLeft = hunk.oldLines;
      let newLeft = hunk.newLines;
      while (at < lines.length && (oldLeft > 0 || newLeft > 0 || lines[at]!.startsWith("\\"))) {
        const body = lines[at]!;
        at += 1;
        const mark = body[0];
        if (mark === "\\") {
          const last = hunk.lines.at(-1);
          if (last !== undefined) last.noNewline = true;
          continue;
        }
        let read: DiffLine;
        if (mark === "+") {
          read = { kind: "added", text: body.slice(1), old: null, new: next++ };
          newLeft -= 1;
        } else if (mark === "-") {
          read = { kind: "removed", text: body.slice(1), old: old++, new: null };
          oldLeft -= 1;
        } else {
          read = { kind: "context", text: body.slice(1), old: old++, new: next++ };
          oldLeft -= 1;
          newLeft -= 1;
        }
        hunk.lines.push(read);
      }
    }
  }
  return files;
}
