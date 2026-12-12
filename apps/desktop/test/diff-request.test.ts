// layer: logic
// A client's request of a work item's Changes tab or Files tab, read as
// whatever arrived (`src/daemon/diff-request.ts`): the source it names, the
// path or folder inside the worktree it names and the side a file is compared
// with, or the sentence each is refused with. Each case
// calls a function with what a client could send; none starts a command.
// The refusals the daemon sends over its socket, each before the read it
// feeds, stand in `daemon-diffs.test.ts`.
import { describe, expect, it } from "vitest";
import { folderNamed, pathNamed, sideNamed, sourceNamed } from "../src/daemon/diff-request";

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

describe("folderNamed", () => {
  it("takes the worktree's top as an empty path and any other folder as a path pathNamed takes", () => {
    for (const path of ["", "a", "a/b", ".github"]) expect(folderNamed(path)).toBe(path);
  });

  it("refuses a path pathNamed refuses, and a value that is no text, with the words of pathNamed", () => {
    for (const path of ["/", "../a", "a//b", "./a", "a/", 0, null, undefined, [""]]) {
      expect(() => folderNamed(path), String(path)).toThrow(new Error(`Owlery reads a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`));
    }
  });
});

describe("sideNamed", () => {
  const sha1 = "0123456789abcdef0123456789abcdef01234567";
  const sha256 = "0123456789abcdef".repeat(4);

  it("takes no side where a client names none, the index and the worktree, a commit by its hash whole or shortened to 4 digits, and a tree by its whole hash of either length, with no other field", () => {
    expect(sideNamed(null)).toBeNull();
    expect(sideNamed(undefined)).toBeNull();
    expect(sideNamed("index")).toBe("index");
    expect(sideNamed("worktree")).toBe("worktree");
    expect(sideNamed({ commit: sha1 })).toEqual({ commit: sha1 });
    expect(sideNamed({ tree: sha256 })).toEqual({ tree: sha256 });
    expect(sideNamed({ commit: sha1, extra: 1 })).toEqual({ commit: sha1 });
    // A round's record names its commit shortened, and the read resolves it in the worktree.
    expect(sideNamed({ commit: sha1.slice(0, 8) })).toEqual({ commit: sha1.slice(0, 8) });
    expect(sideNamed({ commit: sha1.slice(0, 4) })).toEqual({ commit: sha1.slice(0, 4) });
  });

  it("refuses in its own words a commit shortened below 4 digits, a tree shortened, a name git reads as a ref, a side with both a commit and a tree, a kind it does not know and a value that is no side", () => {
    for (const side of [{ commit: sha1.slice(0, 3) }, { tree: sha1.slice(0, 7) }, { commit: "HEAD" }, { commit: `${sha256}0` }, { tree: "main" }, { commit: sha1, tree: sha1 }, { commit: 7 }, "staged", "Index", {}, 7, [sha1], true]) {
      expect(() => sideNamed(side), JSON.stringify(side)).toThrow(new Error(`Owlery reads no side ${JSON.stringify(side)} to compare a file with.`));
    }
  });
});
