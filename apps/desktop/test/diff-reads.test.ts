// layer: process
// The reads of a work item's Changes tab from git (`src/daemon/diff-reads.ts`):
// the list of a source's files with the two sides it is read between, one
// file's hunks, and a file as a commit holds it. Each case runs git in a
// temporary repository and its worktree; the answers a `Daemon` sends of
// them over its socket are `daemon-diffs.test.ts`'s.
import { chmodSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DIFF_FILE_BYTES, type DiffPlace, fileAtCommit, sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import type { DiffSource } from "../src/shared/protocol-diff";
import { branchedWorktree, git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const BRANCH: DiffSource = { kind: "branch" };
const STAGED: DiffSource = { kind: "staged" };
const UNSTAGED: DiffSource = { kind: "unstaged" };

/** Writes each file, its folders made first, under the folder. */
function written(folder: string, files: Record<string, string | Buffer>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
}

/** Writes each file under the folder, commits whatever the folder holds, and gives the commit, whole. */
function committed(folder: string, subject: string, files: Record<string, string | Buffer> = {}): string {
  written(folder, files);
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "--allow-empty", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/** A work item's worktree on a branch of its own off `main`, and the place the reads are given of it. */
async function workItem(title: string): Promise<{ repo: string; worktree: string; place: DiffPlace; baseCommit: string }> {
  const { repo, root } = repository();
  const made = await branchedWorktree({ folder: repo, title, root });
  return { repo, worktree: made.worktree, baseCommit: made.baseCommit, place: { worktree: made.worktree, branch: made.branch, baseCommit: made.baseCommit, baseBranch: made.baseBranch } };
}

/** The paths of a source's list, each with its status. */
async function listed(place: DiffPlace, source: DiffSource): Promise<string[]> {
  return (await sourceFiles(place, source)).files.map(({ path, status }) => `${status} ${path}`);
}

describe("the list of a source's files", () => {
  it("lists the branch's files since the commit its head last shares with its base branch, with the commits it read between, and from the base commit where no base branch is recorded (scenario 3)", async () => {
    const { repo, worktree, place, baseCommit } = await workItem("Merged base");
    committed(worktree, "own", { "own.txt": "own\n" });
    committed(repo, "the base moves on", { "base.txt": "the base's own\n" });
    git(worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const head = git(worktree, "rev-parse", "HEAD").trim();
    const shared = git(repo, "rev-parse", "main").trim();
    expect(await sourceFiles(place, BRANCH)).toEqual({ sides: { from: { commit: shared }, to: { commit: head } }, files: [{ path: "own.txt", status: "added", binary: false, added: 1, removed: 0 }] });
    const unbased = await sourceFiles({ ...place, baseBranch: null }, BRANCH);
    expect(unbased.sides).toEqual({ from: { commit: baseCommit }, to: { commit: head } });
    expect(unbased.files.map(({ path }) => path)).toEqual(["base.txt", "own.txt"]);
    // A work item with no branch yet is read at its worktree's `HEAD`.
    expect((await sourceFiles({ ...place, branch: null }, BRANCH)).sides).toEqual({ from: { commit: shared }, to: { commit: head } });
    await expect(sourceFiles({ ...place, baseCommit: null }, BRANCH)).rejects.toThrow("Owlery recorded no base commit for the work item, so it cannot read its branch's changes.");
    await expect(sourceFiles({ ...place, branch: "owlery/never-cut" }, BRANCH)).rejects.toThrow("Owlery cannot read the head of the branch owlery/never-cut.");
  });

  it("lists the staged change alone as staged, the unstaged change and each untracked file as not staged, neither of them on the branch, and no file git ignores in any source (scenario 5)", async () => {
    const { worktree, place } = await workItem("Uncommitted");
    const head = committed(worktree, "files", { ".gitignore": "*.log\n", "staged.txt": "one\n", "unstaged.txt": "one\n", "both.txt": "one\n" });
    written(worktree, { "staged.txt": "two\n", "both.txt": "two\n" });
    git(worktree, "add", "staged.txt", "both.txt");
    written(worktree, { "unstaged.txt": "two\n", "both.txt": "three\n", "new/untracked.txt": "new\n", "ignored.log": "ignored\n", "new/ignored.log": "ignored\n" });
    git(worktree, "rm", "--quiet", "--cached", ".gitignore");
    written(worktree, { ".gitignore": "*.log\n" });
    expect(await sourceFiles(place, STAGED)).toEqual({
      sides: { from: { commit: head }, to: "index" },
      files: [
        { path: ".gitignore", status: "deleted", binary: false, added: 0, removed: 1 },
        { path: "both.txt", status: "modified", binary: false, added: 1, removed: 1 },
        { path: "staged.txt", status: "modified", binary: false, added: 1, removed: 1 },
      ],
    });
    expect(await sourceFiles(place, UNSTAGED)).toEqual({
      sides: { from: "index", to: "worktree" },
      files: [
        { path: ".gitignore", status: "added", binary: false, added: 1, removed: 0 },
        { path: "both.txt", status: "modified", binary: false, added: 1, removed: 1 },
        { path: "new/untracked.txt", status: "added", binary: false, added: 1, removed: 0 },
        { path: "unstaged.txt", status: "modified", binary: false, added: 1, removed: 1 },
      ],
    });
    expect(await listed(place, BRANCH)).toEqual(["added .gitignore", "added both.txt", "added staged.txt", "added unstaged.txt"]);
  });

  it("reads a commit by its hash, whole or shortened, against its first parent, a root commit against an empty tree, and a merge against its first parent, and refuses a name that is no hash, a hash git reads no commit at and a name git reads as a branch's or a tag's", async () => {
    const { repo, worktree, place } = await workItem("Commits");
    const root = git(repo, "rev-list", "--max-parents=0", "HEAD").trim();
    const empty = git(repo, "hash-object", "-t", "tree", "/dev/null").trim();
    expect(await sourceFiles(place, { kind: "commit", commit: root.slice(0, 7) })).toEqual({ sides: { from: { tree: empty }, to: { commit: root } }, files: [{ path: "README.md", status: "added", binary: false, added: 1, removed: 0 }] });
    const own = committed(worktree, "own", { "own.txt": "own\n", "README.md": "a repository\nof owls\n" });
    expect(await sourceFiles(place, { kind: "commit", commit: own })).toEqual({
      sides: { from: { commit: root }, to: { commit: own } },
      files: [
        { path: "README.md", status: "modified", binary: false, added: 1, removed: 0 },
        { path: "own.txt", status: "added", binary: false, added: 1, removed: 0 },
      ],
    });
    committed(repo, "the base moves on", { "base.txt": "base\n" });
    git(worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const merge = git(worktree, "rev-parse", "HEAD").trim();
    expect(await sourceFiles(place, { kind: "commit", commit: merge })).toEqual({ sides: { from: { commit: own }, to: { commit: merge } }, files: [{ path: "base.txt", status: "added", binary: false, added: 1, removed: 0 }] });
    for (const name of ["--output=/tmp/owl", "HEAD", "main", "abc", ""]) await expect(sourceFiles(place, { kind: "commit", commit: name }), name).rejects.toThrow(`\`${name}\` is no commit's hash.`);
    await expect(sourceFiles(place, { kind: "commit", commit: "0123456789abcdef" })).rejects.toThrow("Git reads no commit at `0123456789abcdef` in the worktree");
    // A tree's hash is no commit's.
    await expect(sourceFiles(place, { kind: "commit", commit: empty })).rejects.toThrow(`Git reads no commit at \`${empty}\` in the worktree`);
    // A name of hex digits alone that git reads as a branch's or a tag's name is refused, though it reads a commit there, and a shortened hash that names the branch's own commit is read.
    // Each name is one the root commit's hash does not open with.
    const branch = root.startsWith("1234") ? "4321" : "1234";
    const tag = root.startsWith("cafe") ? "beef" : "cafe";
    git(worktree, "branch", branch, root);
    git(worktree, "tag", tag, root);
    for (const name of [branch, tag]) await expect(sourceFiles(place, { kind: "commit", commit: name }), name).rejects.toThrow(`Git reads \`${name}\` as a branch's or a tag's name in the worktree ${worktree}, and Owlery reads a commit by its hash alone.`);
    await expect(fileAtCommit(worktree, branch, "README.md")).rejects.toThrow(`Git reads \`${branch}\` as a branch's or a tag's name`);
    git(worktree, "branch", root.slice(0, 6), root);
    expect((await sourceFiles(place, { kind: "commit", commit: root.slice(0, 6) })).sides.to).toEqual({ commit: root });
    // A hash in capitals is the same hash.
    expect((await sourceFiles(place, { kind: "commit", commit: root.slice(0, 7).toUpperCase() })).sides.to).toEqual({ commit: root });
  });

  it("refuses a list of more files than its bound, saying how many the source changed", async () => {
    const { worktree, place } = await workItem("Wide");
    committed(worktree, "three", { "a.txt": "a\n", "b.txt": "b\n", "c.txt": "c\n" });
    expect((await sourceFiles(place, BRANCH, { listed: 3 })).files).toHaveLength(3);
    await expect(sourceFiles(place, BRANCH, { listed: 2 })).rejects.toThrow("The source changed 3 files, more than the 2 the Changes tab lists.");
    written(worktree, { "d.txt": "d\n", "e.txt": "e\n", "f.txt": "f\n" });
    await expect(sourceFiles(place, UNSTAGED, { listed: 2 })).rejects.toThrow("The source changed 3 files, more than the 2 the Changes tab lists.");
  });

  it("lists a source whose files' patches pass the bound on what git prints, since the list asks git for no patch", async () => {
    const { worktree, place } = await workItem("Long patch");
    // 2,000 lines of 100 bytes make a patch of some 200 KB, where the list of the one file is a few dozen bytes.
    committed(worktree, "long", { "long.txt": `${"x".repeat(99)}\n`.repeat(2000) });
    expect((await sourceFiles(place, BRANCH, { output: 64 * 1024 })).files).toEqual([{ path: "long.txt", status: "added", binary: false, added: 2000, removed: 0 }]);
    // A list past the bound is refused.
    await expect(sourceFiles(place, BRANCH, { output: 16 })).rejects.toThrow("The source changed more files than the 20000 the Changes tab lists.");
  });

  it("refuses to read the sources of a worktree that is gone", async () => {
    const { worktree, place } = await workItem("Gone");
    rmSync(worktree, { recursive: true, force: true });
    for (const source of [BRANCH, STAGED, UNSTAGED, { kind: "commit", commit: "abcdef0" } as const]) await expect(sourceFiles(place, source)).rejects.toThrow(`The worktree ${worktree} is gone, so Owlery cannot read its changes.`);
    await expect(sourceFile(place, BRANCH, "README.md")).rejects.toThrow(`The worktree ${worktree} is gone, so Owlery cannot read its changes.`);
    await expect(fileAtCommit(worktree, "abcdef0", "README.md")).rejects.toThrow(`The worktree ${worktree} is gone, so Owlery cannot read its changes.`);
  });
});

describe("one file's hunks", () => {
  it("reads a file's hunks as git prints them, Korean lines as the file holds them, and says a binary file is binary and a path the source no longer changes is gone", async () => {
    const { worktree, place } = await workItem("Hunks");
    const lines = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);
    committed(worktree, "before", { "notes.md": `${lines.join("\n")}\n`, "owl.bin": Buffer.from([0, 1, 2]) });
    const head = committed(worktree, "after", { "notes.md": `${["line 1", "둘째 줄, 한국어", ...lines.slice(2, 11), "line 12 changed"].join("\n")}\n`, "owl.bin": Buffer.from([0, 9, 9]) });
    const commit: DiffSource = { kind: "commit", commit: head };
    expect(await sourceFile(place, commit, "notes.md")).toEqual({
      kind: "text",
      hunks: [
        {
          header: "@@ -1,5 +1,5 @@",
          oldStart: 1,
          oldLines: 5,
          newStart: 1,
          newLines: 5,
          lines: [
            { kind: "context", text: "line 1", old: 1, new: 1 },
            { kind: "removed", text: "line 2", old: 2, new: null },
            { kind: "added", text: "둘째 줄, 한국어", old: null, new: 2 },
            { kind: "context", text: "line 3", old: 3, new: 3 },
            { kind: "context", text: "line 4", old: 4, new: 4 },
            { kind: "context", text: "line 5", old: 5, new: 5 },
          ],
        },
        {
          header: "@@ -9,4 +9,4 @@ line 8",
          oldStart: 9,
          oldLines: 4,
          newStart: 9,
          newLines: 4,
          lines: [
            { kind: "context", text: "line 9", old: 9, new: 9 },
            { kind: "context", text: "line 10", old: 10, new: 10 },
            { kind: "context", text: "line 11", old: 11, new: 11 },
            { kind: "removed", text: "line 12", old: 12, new: null },
            { kind: "added", text: "line 12 changed", old: null, new: 12 },
          ],
        },
      ],
    });
    expect(await sourceFile(place, commit, "owl.bin")).toEqual({ kind: "binary" });
    expect(await sourceFile(place, commit, "README.md")).toEqual({ kind: "gone" });
    // A folder is no file of the list, though git would print the files under it.
    committed(worktree, "a folder", { "src/one.txt": "one\n" });
    expect(await sourceFile(place, BRANCH, "src")).toEqual({ kind: "gone" });
  });

  it("says a file whose diff passes the bound of 2 MiB is too large, with its counts, a tracked one and an untracked one, and draws one under it", async () => {
    const { worktree, place } = await workItem("Large");
    /** A file of lines of 100 bytes each. */
    const lines = (count: number): string => `${"x".repeat(99)}\n`.repeat(count);
    // 22,000 lines are 2,200,000 bytes, past the 2,097,152 of the bound; 20,000 lines with git's mark and head on each stay under it.
    committed(worktree, "large", { "large.txt": lines(22_000), "under.txt": lines(20_000) });
    expect(await sourceFile(place, BRANCH, "large.txt")).toEqual({ kind: "too-large", added: 22_000, removed: 0 });
    expect(await sourceFile(place, BRANCH, "under.txt")).toMatchObject({ kind: "text", hunks: [{ newLines: 20_000 }] });
    // The counts of a file past the bound come from a list of that one file, which asks git for no patch, so a patch past the bound on what git prints still gives them.
    expect(await sourceFile(place, BRANCH, "large.txt", { output: 64 * 1024 })).toEqual({ kind: "too-large", added: 22_000, removed: 0 });
    // And where even that list passes the bound, no counts are read and the file is gone from what the daemon can say of it.
    expect(await sourceFile(place, BRANCH, "large.txt", { output: 16 })).toEqual({ kind: "gone" });
    written(worktree, { "untracked.txt": lines(22_000), "untracked-under.txt": lines(20_000) });
    expect(await sourceFile(place, UNSTAGED, "untracked.txt")).toEqual({ kind: "too-large", added: 22_000, removed: 0 });
    expect(await sourceFile(place, UNSTAGED, "untracked-under.txt")).toMatchObject({ kind: "text", hunks: [{ newLines: 20_000 }] });
  });

  it("reads a file's hunks with three lines of context and the prefixes a/ and b/, whatever the repository's configuration sets for them", async () => {
    const { worktree, place } = await workItem("Configured");
    const lines = Array.from({ length: 9 }, (_, at) => `line ${String(at + 1)}`);
    committed(worktree, "before", { "notes.md": `${lines.join("\n")}\n` });
    written(worktree, { "notes.md": `${lines.map((line, at) => (at === 4 ? "line 5 changed" : line)).join("\n")}\n` });
    // No context, and the prefixes `i/` and `w/` for the index and the worktree, where the options did not say otherwise.
    for (const [key, value] of [["diff.context", "0"], ["diff.mnemonicPrefix", "true"]] as const) git(worktree, "config", key, value);
    expect(await sourceFile(place, UNSTAGED, "notes.md")).toMatchObject({ kind: "text", hunks: [{ header: "@@ -2,7 +2,7 @@ line 1", lines: [{ text: "line 2" }, { text: "line 3" }, { text: "line 4" }, { kind: "removed", text: "line 5" }, { kind: "added", text: "line 5 changed" }, { text: "line 6" }, { text: "line 7" }, { text: "line 8" }] }] });
  });

  it("reads an untracked file's list entry and hunks as git prints them once the file is taken into the index with intent to add: a text file, one with no newline at its end, an empty one, a symbolic link and a binary one", async () => {
    const { worktree, place } = await workItem("Untracked");
    const files = { "text.txt": "one\ntwo\n", "open.txt": "one\ntwo", "empty.txt": "", "owl.bin": Buffer.from([1, 0, 2]) };
    written(worktree, files);
    symlinkSync("text.txt", join(worktree, "link"));
    const paths = [...Object.keys(files), "link"];
    const read = async () => ({ list: (await sourceFiles(place, UNSTAGED)).files, bodies: await Promise.all(paths.map((path) => sourceFile(place, UNSTAGED, path))) });
    const untracked = await read();
    git(worktree, "add", "--intent-to-add", "--", ...paths);
    const intended = await read();
    expect(untracked).toEqual(intended);
    // And what git printed is what the case expects of it.
    expect(untracked.list).toEqual([
      { path: "empty.txt", status: "added", binary: false, added: 0, removed: 0 },
      { path: "link", status: "added", binary: false, added: 1, removed: 0 },
      { path: "open.txt", status: "added", binary: false, added: 2, removed: 0 },
      { path: "owl.bin", status: "added", binary: true, added: null, removed: null },
      { path: "text.txt", status: "added", binary: false, added: 2, removed: 0 },
    ]);
    expect(untracked.bodies).toEqual([
      {
        kind: "text",
        hunks: [
          {
            header: "@@ -0,0 +1,2 @@",
            oldStart: 0,
            oldLines: 0,
            newStart: 1,
            newLines: 2,
            lines: [
              { kind: "added", text: "one", old: null, new: 1 },
              { kind: "added", text: "two", old: null, new: 2 },
            ],
          },
        ],
      },
      {
        kind: "text",
        hunks: [
          {
            header: "@@ -0,0 +1,2 @@",
            oldStart: 0,
            oldLines: 0,
            newStart: 1,
            newLines: 2,
            lines: [
              { kind: "added", text: "one", old: null, new: 1 },
              { kind: "added", text: "two", old: null, new: 2, noNewline: true },
            ],
          },
        ],
      },
      { kind: "text", hunks: [] },
      { kind: "binary" },
      { kind: "text", hunks: [{ header: "@@ -0,0 +1 @@", oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [{ kind: "added", text: "text.txt", old: null, new: 1, noNewline: true }] }] },
    ]);
  });

  it("takes each kind of change as one of the three statuses and a body: a change of mode alone, a symbolic link, a submodule's commit, a file whose kind changed, a path still unmerged, and an untracked repository inside the worktree", async () => {
    const { repo, worktree, place } = await workItem("Kinds");
    const sub = git(repo, "rev-parse", "HEAD").trim();
    committed(worktree, "kinds", { "run.sh": "echo owl\n", "kind.txt": "a file\n", "conflict.txt": "base\n" });
    git(worktree, "update-index", "--add", "--cacheinfo", `160000,${sub},vendor`);
    git(worktree, "commit", "--quiet", "-m", "a submodule");
    // The submodule's folder, empty, as a submodule not checked out stands.
    mkdirSync(join(worktree, "vendor"));
    // The other side of a conflict, on a branch of its own, merged while the index holds no change, as git asks.
    git(worktree, "switch", "--quiet", "-c", "side");
    const side = committed(worktree, "side", { "conflict.txt": "side\n" });
    git(worktree, "switch", "--quiet", "-");
    committed(worktree, "ours", { "conflict.txt": "ours\n" });
    expect(() => git(worktree, "merge", "--quiet", side)).toThrow();
    const other = committed(repo, "another commit", { "other.txt": "other\n" });
    // The changes, staged: a mode, a submodule's commit and a file that became a link.
    chmodSync(join(worktree, "run.sh"), 0o755);
    git(worktree, "add", "run.sh");
    git(worktree, "update-index", "--cacheinfo", `160000,${other},vendor`);
    rmSync(join(worktree, "kind.txt"));
    symlinkSync("run.sh", join(worktree, "kind.txt"));
    git(worktree, "add", "kind.txt");
    // An untracked repository inside the worktree.
    mkdirSync(join(worktree, "nested"));
    git(join(worktree, "nested"), "init", "--quiet");
    expect(await sourceFiles(place, STAGED)).toMatchObject({
      files: [
        { path: "kind.txt", status: "modified", binary: false, added: 1, removed: 1 },
        { path: "run.sh", status: "modified", binary: false, added: 0, removed: 0 },
        { path: "vendor", status: "modified", binary: false, added: 1, removed: 1 },
      ],
    });
    expect(await sourceFile(place, STAGED, "run.sh")).toEqual({ kind: "text", hunks: [] });
    expect(await sourceFile(place, STAGED, "kind.txt")).toMatchObject({ kind: "text", hunks: [{ lines: [{ kind: "removed", text: "a file" }] }, { lines: [{ kind: "added", text: "run.sh", noNewline: true }] }] });
    expect(await sourceFile(place, STAGED, "vendor")).toMatchObject({ kind: "text", hunks: [{ lines: [{ text: `Subproject commit ${sub}` }, { text: `Subproject commit ${other}` }] }] });
    // The unmerged path is the worktree against our side, and the untracked repository a folder with no line.
    expect(await sourceFiles(place, UNSTAGED)).toMatchObject({
      files: [
        { path: "conflict.txt", status: "modified", binary: false, added: 4, removed: 0 },
        { path: "nested", status: "added", binary: false, added: null, removed: null },
      ],
    });
    expect(await sourceFile(place, UNSTAGED, "conflict.txt")).toMatchObject({ kind: "text", hunks: [{ lines: [{ text: "<<<<<<< HEAD" }, { text: "ours" }, { text: "=======" }, { text: "side" }, { text: `>>>>>>> ${side}` }] }] });
    expect(await sourceFile(place, UNSTAGED, "nested")).toEqual({ kind: "text", hunks: [] });
  });

  it("reads a path that holds a space, a quote, a tab and Korean letters in the list and in its hunks", async () => {
    const { worktree, place } = await workItem("Odd paths");
    const path = '새 폴더/a "quoted"\tname.txt';
    committed(worktree, "odd", { [path]: "one\n" });
    expect(await listed(place, BRANCH)).toEqual([`added ${path}`]);
    expect(await sourceFile(place, BRANCH, path)).toMatchObject({ kind: "text", hunks: [{ lines: [{ kind: "added", text: "one" }] }] });
    written(worktree, { [path]: "two\n", "with space.txt": "new\n" });
    // In the order of the paths' bytes, as git orders them: a Korean letter's first byte stands after every ASCII letter's.
    expect(await listed(place, UNSTAGED)).toEqual(["added with space.txt", `modified ${path}`]);
    expect(await sourceFile(place, UNSTAGED, path)).toMatchObject({ kind: "text", hunks: [{ lines: [{ kind: "removed", text: "one" }, { kind: "added", text: "two" }] }] });
    // A path git would read as a pattern is read as the path alone.
    committed(worktree, "patterns", { "a*.txt": "star\n", "ab.txt": "ab\n" });
    expect(await sourceFile(place, { kind: "commit", commit: git(worktree, "rev-parse", "HEAD").trim() }, "a*.txt")).toMatchObject({ kind: "text", hunks: [{ lines: [{ text: "star" }] }] });
  });
});

describe("a file as a commit holds it", () => {
  it("reads a file's text as a commit holds it, says a binary or too large file is so with no text, gives no text where the commit holds no file at the path or a folder, and refuses a name that is no hash", async () => {
    const { worktree } = await workItem("At a commit");
    const first = committed(worktree, "first", { "notes.md": "첫 줄\nsecond\n", "owl.bin": Buffer.from([0, 1]), "large.txt": "y".repeat(DIFF_FILE_BYTES + 1), "src/one.ts": "one\n" });
    committed(worktree, "second", { "notes.md": "changed\n" });
    expect(await fileAtCommit(worktree, first.slice(0, 8), "notes.md")).toEqual({ text: "첫 줄\nsecond\n", binary: false, tooLarge: false });
    expect(await fileAtCommit(worktree, first, "owl.bin")).toEqual({ text: null, binary: true, tooLarge: false });
    expect(await fileAtCommit(worktree, first, "large.txt")).toEqual({ text: null, binary: false, tooLarge: true });
    for (const path of ["missing.md", "src", "src/one.ts/x"]) expect(await fileAtCommit(worktree, first, path), path).toEqual({ text: null, binary: false, tooLarge: false });
    await expect(fileAtCommit(worktree, "HEAD", "notes.md")).rejects.toThrow("`HEAD` is no commit's hash.");
    await expect(fileAtCommit(worktree, "0123456789abcdef", "notes.md")).rejects.toThrow("Git reads no commit at `0123456789abcdef` in the worktree");
  });
});
