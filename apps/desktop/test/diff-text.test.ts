// layer: logic
// The reading of git's unified diff into files, hunks and lines
// (`src/daemon/diff-text.ts`). Each case hands the reader a text git prints
// for `git diff --no-color --no-renames -U3 --src-prefix=a/ --dst-prefix=b/`
// and reads its answer; the reads that run git for it are
// `diff-reads.test.ts`'s.
import { describe, expect, it } from "vitest";
import { readDiff } from "../src/daemon/diff-text";

/** The lines of a text, each ended by a newline, as git prints them. */
const printed = (...lines: string[]): string => lines.map((line) => `${line}\n`).join("");

describe("the reading of git's unified diff", () => {
  it("reads a changed file's hunks with their four numbers, their `@@` line whole, and each line with its kind and its number on each side it stands on", () => {
    const text = printed(
      "diff --git a/src/owl.ts b/src/owl.ts",
      "index 1111111..2222222 100644",
      "--- a/src/owl.ts",
      "+++ b/src/owl.ts",
      "@@ -1,3 +1,4 @@ export function owl() {",
      " one",
      "-two",
      "+TWO",
      "+two and a half",
      " three",
      "@@ -10 +11,0 @@",
      "-ten",
    );
    expect(readDiff(text)).toEqual([
      {
        path: "src/owl.ts",
        binary: false,
        hunks: [
          {
            header: "@@ -1,3 +1,4 @@ export function owl() {",
            oldStart: 1,
            oldLines: 3,
            newStart: 1,
            newLines: 4,
            lines: [
              { kind: "context", text: "one", old: 1, new: 1 },
              { kind: "removed", text: "two", old: 2, new: null },
              { kind: "added", text: "TWO", old: null, new: 2 },
              { kind: "added", text: "two and a half", old: null, new: 3 },
              { kind: "context", text: "three", old: 3, new: 4 },
            ],
          },
          // A count git leaves out of the `@@` line is 1.
          { header: "@@ -10 +11,0 @@", oldStart: 10, oldLines: 1, newStart: 11, newLines: 0, lines: [{ kind: "removed", text: "ten", old: 10, new: null }] },
        ],
      },
    ]);
  });

  it("reads a new file and a deleted file by the path of the side that holds them, and marks the line git's \"No newline at end of file\" follows, on either side", () => {
    const text = printed(
      "diff --git a/new.txt b/new.txt",
      "new file mode 100644",
      "index 0000000..3333333",
      "--- /dev/null",
      "+++ b/new.txt",
      "@@ -0,0 +1,2 @@",
      "+first",
      "+last",
      "\\ No newline at end of file",
      "diff --git a/old.txt b/old.txt",
      "deleted file mode 100644",
      "index 4444444..0000000",
      "--- a/old.txt",
      "+++ /dev/null",
      "@@ -1 +0,0 @@",
      "-only",
      "\\ No newline at end of file",
    );
    expect(readDiff(text)).toEqual([
      {
        path: "new.txt",
        binary: false,
        hunks: [
          {
            header: "@@ -0,0 +1,2 @@",
            oldStart: 0,
            oldLines: 0,
            newStart: 1,
            newLines: 2,
            lines: [
              { kind: "added", text: "first", old: null, new: 1 },
              { kind: "added", text: "last", old: null, new: 2, noNewline: true },
            ],
          },
        ],
      },
      { path: "old.txt", binary: false, hunks: [{ header: "@@ -1 +0,0 @@", oldStart: 1, oldLines: 1, newStart: 0, newLines: 0, lines: [{ kind: "removed", text: "only", old: 1, new: null, noNewline: true }] }] },
    ]);
  });

  it("marks a removed line and the added line after it apart where each side ends with no newline", () => {
    const text = printed("diff --git a/end.txt b/end.txt", "--- a/end.txt", "+++ b/end.txt", "@@ -1 +1 @@", "-was", "\\ No newline at end of file", "+is", "\\ No newline at end of file");
    expect(readDiff(text)[0]?.hunks[0]?.lines).toEqual([
      { kind: "removed", text: "was", old: 1, new: null, noNewline: true },
      { kind: "added", text: "is", old: null, new: 1, noNewline: true },
    ]);
  });

  it("reads a binary file as binary with no hunk, and a file whose mode alone changed as text with no hunk", () => {
    const text = printed("diff --git a/owl.bin b/owl.bin", "index 5555555..6666666 100644", "Binary files a/owl.bin and b/owl.bin differ", "diff --git a/run.sh b/run.sh", "old mode 100644", "new mode 100755");
    expect(readDiff(text)).toEqual([
      { path: "owl.bin", binary: true, hunks: [] },
      { path: "run.sh", binary: false, hunks: [] },
    ]);
  });

  it("reads a file whose kind changed, which git prints as a deletion and an addition of one path, as two files of that path, and a submodule's commit as a line", () => {
    const text = printed(
      "diff --git a/link b/link",
      "deleted file mode 100644",
      "--- a/link",
      "+++ /dev/null",
      "@@ -1 +0,0 @@",
      "-x",
      "diff --git a/link b/link",
      "new file mode 120000",
      "--- /dev/null",
      "+++ b/link",
      "@@ -0,0 +1 @@",
      "+target.txt",
      "\\ No newline at end of file",
      "diff --git a/vendor b/vendor",
      "--- a/vendor",
      "+++ b/vendor",
      "@@ -1 +1 @@",
      "-Subproject commit 7777777777777777777777777777777777777777",
      "+Subproject commit 8888888888888888888888888888888888888888",
    );
    expect(readDiff(text).map(({ path, hunks }) => [path, hunks.flatMap(({ lines }) => lines.map(({ kind, text: said }) => `${kind} ${said}`))])).toEqual([
      ["link", ["removed x"]],
      ["link", ["added target.txt"]],
      ["vendor", ["removed Subproject commit 7777777777777777777777777777777777777777", "added Subproject commit 8888888888888888888888888888888888888888"]],
    ]);
  });

  it("reads a path git quotes, with its escapes and its bytes, a path with a space, after which git writes a tab, and a binary file's path from its `diff --git` line", () => {
    const text = printed(
      'diff --git "a/\\354\\203\\210 \\"file\\"\\t.txt" "b/\\354\\203\\210 \\"file\\"\\t.txt"',
      '--- "a/\\354\\203\\210 \\"file\\"\\t.txt"',
      '+++ "b/\\354\\203\\210 \\"file\\"\\t.txt"',
      "@@ -1 +1 @@",
      "-a",
      "+b",
      "diff --git a/with space.txt b/with space.txt",
      "--- a/with space.txt\t",
      "+++ b/with space.txt\t",
      "@@ -1 +1 @@",
      "-a",
      "+b",
      "diff --git a/a b/c.bin b/a b/c.bin",
      "Binary files a/a b/c.bin and b/a b/c.bin differ",
      'diff --git "a/\\303\\251.bin" "b/\\303\\251.bin"',
      'Binary files "a/\\303\\251.bin" and "b/\\303\\251.bin" differ',
    );
    expect(readDiff(text).map(({ path }) => path)).toEqual(['새 "file"\t.txt', "with space.txt", "a b/c.bin", "é.bin"]);
  });

  it("reads an empty line inside a hunk as a context line with no text, keeps a line that opens like a file's head as a hunk's line, and leaves out what git prints outside any file", () => {
    const text = printed(
      "* Unmerged path conflicted.txt",
      "diff --git a/notes.md b/notes.md",
      "--- a/notes.md",
      "+++ b/notes.md",
      "@@ -1,3 +1,3 @@",
      " first",
      "",
      "-diff --git a/x b/x",
      "+@@ -1 +1 @@",
    );
    expect(readDiff(text)).toEqual([
      {
        path: "notes.md",
        binary: false,
        hunks: [
          {
            header: "@@ -1,3 +1,3 @@",
            oldStart: 1,
            oldLines: 3,
            newStart: 1,
            newLines: 3,
            lines: [
              { kind: "context", text: "first", old: 1, new: 1 },
              { kind: "context", text: "", old: 2, new: 2 },
              { kind: "removed", text: "diff --git a/x b/x", old: 3, new: null },
              { kind: "added", text: "@@ -1 +1 @@", old: null, new: 3 },
            ],
          },
        ],
      },
    ]);
  });

  it("keeps a carriage return at a line's end as part of its text, and reads no file from an empty text", () => {
    const text = printed("diff --git a/crlf.txt b/crlf.txt", "--- a/crlf.txt", "+++ b/crlf.txt", "@@ -1 +1 @@", "-old\r", "+new\r");
    expect(readDiff(text)[0]?.hunks[0]?.lines.map(({ text: said }) => said)).toEqual(["old\r", "new\r"]);
    expect(readDiff("")).toEqual([]);
  });
});
