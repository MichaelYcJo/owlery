// layer: logic
// The bound on a file's size under the folders `FOLDERS` of
// `scripts/file-sizes.mjs` names: a file past `LIMIT` lines fails unless
// `EXCEPTIONS` of the same module names it with one line of why, a line of
// that list with no reason fails, and so does a line whose path is no file
// under the folders or no file past the limit, so the list holds no stale
// line. The judgment is a pure function of the counts, and so is the judgment
// of the files past `GUIDE` that the notice names. One case hands the limit's
// judgment this repository's own working tree, counted by the notice's walk
// `treeCounts` of `scripts/file-sizes-notice.mjs`, which reads the file
// system with no git, so a change that grows a file past the limit fails the
// suite, and so does a change that shrinks a listed file under it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOLDERS, GUIDE, grown, LIMIT, lineCount, pastGuide, refusals } from "../../../scripts/file-sizes.mjs";
import { treeCounts } from "../../../scripts/file-sizes-notice.mjs";
import { ownPath } from "./own-repository";

/** The repository's top. */
const TOP = join(__dirname, "..", "..", "..");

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

describe("the judgment past the guide", () => {
  it("names each file past the guide and none at it, with its count, in the order of the paths, whatever the list names (S9 of #532)", () => {
    const counts = { "apps/desktop/test/b.test.ts": GUIDE + 1, "apps/desktop/src/at.ts": GUIDE, "apps/desktop/src/renderer/index.html": LIMIT + 400, "apps/desktop/src/a.ts": GUIDE + 150 };
    expect(pastGuide(counts)).toEqual([
      { path: "apps/desktop/src/a.ts", count: GUIDE + 150 },
      { path: "apps/desktop/src/renderer/index.html", count: LIMIT + 400 },
      { path: "apps/desktop/test/b.test.ts", count: GUIDE + 1 },
    ]);
    expect(pastGuide({ "apps/desktop/src/at.ts": GUIDE })).toEqual([]);
  });

  it("names each file past the guide whose count grew since the base, a path the base does not hold counting zero, and no file that shrank, kept its count or stays at the guide, in the order of the paths (S10 of #532)", () => {
    const before = { "apps/desktop/src/grew.ts": GUIDE + 100, "apps/desktop/src/shrank.ts": GUIDE + 100, "apps/desktop/src/kept.ts": GUIDE + 100, "apps/desktop/src/crossed.ts": GUIDE - 10, "apps/desktop/src/small.ts": 10, "apps/desktop/src/old-name.ts": GUIDE + 100 };
    const now = { "apps/desktop/src/shrank.ts": GUIDE + 50, "apps/desktop/src/kept.ts": GUIDE + 100, "apps/desktop/src/small.ts": GUIDE, "apps/desktop/src/new-name.ts": GUIDE + 100, "apps/desktop/src/grew.ts": GUIDE + 101, "apps/desktop/src/crossed.ts": GUIDE + 1 };
    expect(grown(now, before)).toEqual([
      { path: "apps/desktop/src/crossed.ts", count: GUIDE + 1, was: GUIDE - 10 },
      { path: "apps/desktop/src/grew.ts", count: GUIDE + 101, was: GUIDE + 100 },
      { path: "apps/desktop/src/new-name.ts", count: GUIDE + 100, was: null },
    ]);
    expect(grown({ "apps/desktop/src/kept.ts": GUIDE + 100 }, { "apps/desktop/src/kept.ts": GUIDE + 100 })).toEqual([]);
  });
});

describe("this repository's tree", () => {
  it("holds no file past the limit under the folders that the list does not name, and the list holds a reason for each line and no stale line (S1, S2 and S8 of #532)", () => {
    for (const folder of FOLDERS) ownPath(folder, __filename);
    const counts = treeCounts(TOP);
    // The walk read the folders, where a folder that does not stand holds no file: each holds a file it counted, and this file is one, at its own count.
    for (const folder of FOLDERS) expect(Object.keys(counts).some((path) => path.startsWith(`${folder}/`)), folder).toBe(true);
    expect(counts["apps/desktop/test/file-sizes.test.ts"]).toBe(lineCount(readFileSync(__filename, "utf8")));
    expect(refusals(counts)).toEqual([]);
  });
});
