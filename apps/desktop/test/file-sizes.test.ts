// layer: logic
// The bound on a file's size under the folders `FOLDERS` of
// `scripts/file-sizes.mjs` names: a file past `LIMIT` lines fails unless
// `EXCEPTIONS` of the same module names it with one line of why, a line of
// that list with no reason fails, and so does a line whose path is no file
// under the folders or no file past the limit, so the list holds no stale
// line. The judgment is a pure function of the counts. One case hands it this
// repository's own working tree, read from the file system with no git, so a
// change that grows a file past the limit fails the suite, and so does a
// change that shrinks a listed file under it.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { FOLDERS, LIMIT, lineCount, refusals } from "../../../scripts/file-sizes.mjs";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

/** Each file under a folder of `FOLDERS` in this working tree, by its path from the repository's top, with its line count. */
function countsOfTheTree(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const folder of FOLDERS) {
    for (const entry of readdirSync(join(TOP, folder), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const file = join(entry.parentPath, entry.name);
      counts[relative(TOP, file).split(sep).join("/")] = lineCount(readFileSync(file, "utf8"));
    }
  }
  return counts;
}

describe("a file's line count", () => {
  it("counts each newline, and a last line with no newline as one, so an empty file counts zero (S6 of #532)", () => {
    expect(lineCount("")).toBe(0);
    expect(lineCount("one\n")).toBe(1);
    expect(lineCount("one")).toBe(1);
    expect(lineCount("one\ntwo")).toBe(2);
    expect(lineCount("one\ntwo\n")).toBe(2);
    expect(lineCount("\n")).toBe(1);
    expect(lineCount("one\n\n")).toBe(2);
  });
});

describe("the judgment on the counts", () => {
  it("refuses nothing for a file of exactly the limit's lines that no line of the list names (S1 of #532)", () => {
    expect(refusals({ "apps/desktop/src/a.ts": LIMIT, "apps/desktop/test/b.test.ts": 3 }, {})).toEqual([]);
  });

  it("refuses a file one line past the limit that the list does not name, by its path from the top and its count (S2 of #532)", () => {
    expect(refusals({ "apps/desktop/src/a.ts": LIMIT + 1, "apps/desktop/src/b.ts": LIMIT }, {})).toEqual([
      `apps/desktop/src/a.ts: ${LIMIT + 1} lines, past the limit of ${LIMIT}. Split it by subject, or, where it holds no logic, list it in EXCEPTIONS of scripts/file-sizes.mjs with one line of why.`,
    ]);
  });

  it("refuses nothing for a file past the limit that the list names with a reason (S3 of #532)", () => {
    expect(refusals({ "apps/desktop/src/page.html": LIMIT + 400 }, { "apps/desktop/src/page.html": "The page's markup and style, with no logic." })).toEqual([]);
  });

  it("refuses a line of the list whose reason is empty or white space alone, by its path (S4 of #532)", () => {
    expect(refusals({ "apps/desktop/src/a.html": LIMIT + 1, "apps/desktop/src/b.html": LIMIT + 1 }, { "apps/desktop/src/a.html": "", "apps/desktop/src/b.html": " \t " })).toEqual([
      "apps/desktop/src/a.html: listed in EXCEPTIONS of scripts/file-sizes.mjs with no reason. Write its one line of why.",
      "apps/desktop/src/b.html: listed in EXCEPTIONS of scripts/file-sizes.mjs with no reason. Write its one line of why.",
    ]);
  });

  it("refuses a line of the list whose path is no file under the folders, and one whose file is not past the limit, by its path, in the order of the paths (S5 of #532)", () => {
    expect(refusals({ "apps/desktop/src/shrank.html": LIMIT }, { "apps/desktop/src/shrank.html": "A table.", "apps/desktop/src/gone.html": "A table." })).toEqual([
      `apps/desktop/src/gone.html: listed in EXCEPTIONS of scripts/file-sizes.mjs, and no file under ${FOLDERS.join(" or ")} stands at that path. Remove its line.`,
      `apps/desktop/src/shrank.html: ${LIMIT} lines, not past the limit of ${LIMIT}, and listed in EXCEPTIONS of scripts/file-sizes.mjs. Remove its line.`,
    ]);
  });
});

describe("this repository's tree", () => {
  it("holds no file past the limit under the folders that the list does not name, and the list holds a reason for each line and no stale line (S1, S2 and S8 of #532)", () => {
    const counts = countsOfTheTree();
    // The walk read the folders: this file is one of the files it counted, at its own count.
    expect(counts["apps/desktop/test/file-sizes.test.ts"]).toBe(lineCount(readFileSync(__filename, "utf8")));
    expect(refusals(counts)).toEqual([]);
  });
});
