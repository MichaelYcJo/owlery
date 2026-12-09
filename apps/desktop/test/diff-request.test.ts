// layer: logic
// A client's request of a work item's Changes tab, read as whatever arrived
// (`src/daemon/diff-request.ts`): the source it names and the path inside
// the worktree it names, or the sentence each is refused with. Each case
// calls a function with what a client could send; none starts a command.
// The refusals the daemon sends over its socket, each before the read it
// feeds, stand in `daemon-diffs.test.ts`.
import { describe, expect, it } from "vitest";
import { pathNamed, sourceNamed } from "../src/daemon/diff-request";

describe("sourceNamed", () => {
  it("takes each kind of a source with the fields that kind has, and no other field", () => {
    for (const kind of ["branch", "staged", "unstaged", "turn"] as const) expect(sourceNamed({ kind })).toEqual({ kind });
    expect(sourceNamed({ kind: "commit", commit: "abc1234" })).toEqual({ kind: "commit", commit: "abc1234" });
    expect(sourceNamed({ kind: "staged", extra: 1, commit: "abc1234" })).toEqual({ kind: "staged" });
    expect(sourceNamed({ kind: "commit", commit: "abc1234", extra: 1 })).toEqual({ kind: "commit", commit: "abc1234" });
  });

  it("refuses in its own words a source of no kind it reads, a commit with no hash that is text, and a source that is no object", () => {
    for (const source of [{ kind: "stage" }, { kind: "Branch" }, {}, { kind: "commit" }, { kind: "commit", commit: 7 }, "branch", null, undefined, 3, [{ kind: "branch" }]]) {
      expect(() => sourceNamed(source), JSON.stringify(source)).toThrow(new Error(`Owlery reads no source ${JSON.stringify(source)} of a work item's changes.`));
    }
  });
});

describe("pathNamed", () => {
  it("takes a path from the worktree's top", () => {
    for (const path of ["own.txt", "a/b.txt", ".gitignore", "a/..b/c", "a/.b"]) expect(pathNamed(path)).toBe(path);
  });

  it("refuses in its own words a path that is no path inside the worktree: one that leaves it, one from the disk's top, an empty one, one with an empty or a `.` part, and one that is no text", () => {
    for (const path of ["../outside.txt", "a/../b.txt", "a/..", "/etc/passwd", "", "./own.txt", "a/./b", "a//b", "a/", 7, null, undefined, ["own.txt"]]) {
      expect(() => pathNamed(path), String(path)).toThrow(new Error(`Owlery reads a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`));
    }
  });
});
