// layer: process
// The reads of a work item's Files tab (`src/daemon/file-reads.ts`): the
// entries of one folder of its worktree with their marks against the commit
// the branch last shares with its base, and the file the worktree holds at a
// path with whether it differs from the file a side holds there. Each case
// runs git in a temporary repository and its worktree; the answers a `Daemon`
// sends of them over its socket are `daemon-diffs.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DIFF_FILE_BYTES, type DiffPlace } from "../src/daemon/diff-reads";
import { readFolder, readWorktreeFile } from "../src/daemon/file-reads";
import type { FolderEntry } from "../src/shared/protocol-files";
import { branchedWorktree, git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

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

/** A folder's entries as `kind name change`, with `!` before an ignored entry, in the order the read gives them. */
async function listed(place: DiffPlace, folder: string): Promise<string[]> {
  return (await readFolder(place, folder)).entries.map(({ name, kind, ignored, change }) => `${ignored ? "!" : ""}${kind} ${name} ${change ?? "-"}`);
}

describe("the entries of a folder", () => {
  it("lists the top folder with folders before files, each group in the order of the bytes of the names, and a name in Korean as it stands (scenario 1)", async () => {
    const { worktree, place } = await workItem("Order");
    committed(worktree, "files", { "b2.txt": "b\n", "B.txt": "B\n", "한글.txt": "가\n", "m/inside.txt": "m\n", "a/inside.txt": "a\n", "Z/inside.txt": "Z\n" });
    expect(await listed(place, "")).toEqual(["folder Z holds", "folder a holds", "folder m holds", "file B.txt added", "file README.md -", "file b2.txt added", "file 한글.txt added"]);
  });

  it("marks what the worktree changed since the commit the branch last shares with its base: committed, staged, not staged and untracked, a deleted file in its folder, and a folder that holds a change at any depth (scenario 2)", async () => {
    const { repo, worktree, place } = await workItem("Marks");
    committed(repo, "the base's own files", { "gone.txt": "gone\n", "kept.txt": "kept\n", "deep/er/base.txt": "base\n" });
    git(worktree, "merge", "--quiet", "main");
    const shared = git(repo, "rev-parse", "main").trim();
    committed(worktree, "branch work", { "committed.txt": "c\n", "deep/er/branch.txt": "b\n" });
    written(worktree, { "staged.txt": "s\n", "kept.txt": "kept, changed\n", "untracked.txt": "u\n", "plain/clean.txt": "clean\n" });
    git(worktree, "add", "staged.txt");
    rmSync(join(worktree, "gone.txt"));
    const read = await readFolder(place, "");
    expect(read.from).toBe(shared);
    expect(await listed(place, "")).toEqual(["folder deep holds", "folder plain holds", "file README.md -", "file committed.txt added", "file gone.txt deleted", "file kept.txt modified", "file staged.txt added", "file untracked.txt added"]);
    expect(await listed(place, "deep")).toEqual(["folder er holds"]);
    expect(await listed(place, "deep/er")).toEqual(["file base.txt -", "file branch.txt added"]);
  });

  it("stands a folder deleted from the disk in its folder as a folder that holds a change, and lists what the base held in it (scenario 2)", async () => {
    const { repo, worktree, place } = await workItem("Deleted folder");
    committed(repo, "the base's folder", { "old/inside.txt": "inside\n", "old/sub/deeper.txt": "deeper\n" });
    git(worktree, "merge", "--quiet", "main");
    rmSync(join(worktree, "old"), { recursive: true });
    expect(await listed(place, "")).toEqual(["folder old holds", "file README.md -"]);
    expect(await listed(place, "old")).toEqual(["folder sub holds", "file inside.txt deleted"]);
    // A folder only the index holds, whose files neither the disk nor the base hold, is a folder with no entry.
    committed(worktree, "a folder the base never held", { "branch/only.txt": "only\n" });
    rmSync(join(worktree, "branch"), { recursive: true });
    expect(await listed(place, "branch")).toEqual([]);
  });

  it("lists the entries of an empty folder the disk holds, which neither the index nor the base holds (scenario 1)", async () => {
    const { worktree, place } = await workItem("Empty folder");
    mkdirSync(join(worktree, "empty"));
    expect(await listed(place, "")).toEqual(["folder empty -", "file README.md -"]);
    expect(await listed(place, "empty")).toEqual([]);
  });

  it("marks a file taken out of the index and kept on disk as modified, since git lists it as deleted from the base and as untracked at once (scenario 2)", async () => {
    const { repo, worktree, place } = await workItem("Out of the index");
    committed(repo, "the base's file", { "kept.txt": "kept\n" });
    git(worktree, "merge", "--quiet", "main");
    git(worktree, "rm", "--quiet", "--cached", "kept.txt");
    expect(await listed(place, "")).toEqual(["file README.md -", "file kept.txt modified"]);
  });

  it("lists a file and a folder git ignores in their own ink with no mark, a folder as git collapses it, and no entry of git's own (scenario 2)", async () => {
    const { worktree, place } = await workItem("Ignored");
    committed(worktree, "ignores", { ".gitignore": "*.log\nbuild/\n.env\n" });
    written(worktree, { "owl.log": "ignored\n", "build/out.txt": "out\n", ".env": "SECRET=1\n", "src/owl.log": "ignored\n", "src/code.ts": "code\n" });
    expect(await listed(place, "")).toEqual(["!folder build -", "folder src holds", "!file .env -", "file .gitignore added", "file README.md -", "!file owl.log -"]);
    expect(await listed(place, "src")).toEqual(["file code.ts added", "!file owl.log -"]);
  });

  it("names a symbolic link and a repository inside the worktree as such, and marks what git lists of them as added (scenario 2)", async () => {
    const { worktree, place } = await workItem("Kinds");
    mkdirSync(join(worktree, "inner"));
    git(join(worktree, "inner"), "init", "--quiet");
    written(worktree, { "inner/file.txt": "inside\n" });
    symlinkSync("README.md", join(worktree, "link"));
    expect(await listed(place, "")).toEqual(["repository inner added", "file README.md -", "link link added"]);
  });

  it("marks nothing where the work item records no base commit, and still names what git ignores (scenario 2)", async () => {
    const { worktree, place } = await workItem("No base");
    committed(worktree, "ignores", { ".gitignore": "*.log\n" });
    written(worktree, { "owl.log": "ignored\n", "new.txt": "new\n" });
    expect(await readFolder({ ...place, baseCommit: null }, "")).toEqual({
      from: null,
      entries: [
        { name: ".gitignore", kind: "file", ignored: false, change: null },
        { name: "README.md", kind: "file", ignored: false, change: null },
        { name: "new.txt", kind: "file", ignored: false, change: null },
        { name: "owl.log", kind: "file", ignored: true, change: null },
      ],
    });
  });

  it("writes nothing to the worktree, its index or its refs: a file whose stat the index holds stale leaves the index as it was (scenario 10)", async () => {
    const { repo, worktree, place } = await workItem("Writes nothing");
    // The base holds the file, so the diff against it must compare the file on disk with what the index holds.
    committed(repo, "the base's file", { "tracked.txt": "same\n" });
    git(worktree, "merge", "--quiet", "main");
    // The same bytes with another time change the file's stat, so a read of git that refreshes the index would write it.
    utimesSync(join(worktree, "tracked.txt"), 1_000_000_000, 1_000_000_000);
    const index = join(git(worktree, "rev-parse", "--absolute-git-dir").trim(), "index");
    const before = { bytes: readFileSync(index), status: git(worktree, "--no-optional-locks", "status", "--porcelain=v2", "--branch"), refs: git(worktree, "for-each-ref") };
    await readFolder(place, "");
    await readWorktreeFile(place, "tracked.txt", { commit: git(worktree, "rev-parse", "HEAD").trim() });
    expect(readFileSync(index).equals(before.bytes)).toBe(true);
    expect(git(worktree, "--no-optional-locks", "status", "--porcelain=v2", "--branch")).toBe(before.status);
    expect(git(worktree, "for-each-ref")).toBe(before.refs);
  });

  it("refuses in its own words a worktree that is gone, a link among the parts of the folder, a folder that no place holds and a path of a file, and a folder with more entries than the bound (scenario 10)", async () => {
    const { worktree, place } = await workItem("Refusals");
    committed(worktree, "files", { "deep/er/base.txt": "base\n", "many/one.txt": "1\n", "many/two.txt": "2\n", "many/three.txt": "3\n" });
    symlinkSync("deep", join(worktree, "alias"));
    await expect(readFolder(place, "alias")).rejects.toThrow("`alias` is a link, and Owlery lists no folder through a link.");
    await expect(readFolder(place, "alias/er")).rejects.toThrow("`alias` is a link, and Owlery lists no folder through a link.");
    await expect(readFolder(place, "nowhere")).rejects.toThrow("The folder nowhere is none that the worktree, git's index or the base holds.");
    await expect(readFolder(place, "README.md")).rejects.toThrow("The folder README.md is none that the worktree, git's index or the base holds.");
    expect((await readFolder(place, "many", { listed: 3 })).entries).toHaveLength(3);
    await expect(readFolder(place, "many", { listed: 2 })).rejects.toThrow("The folder many holds 3 entries, more than the 2 the Files tab lists.");
    await expect(readFolder(place, "", { listed: 2 })).rejects.toThrow("The folder at the worktree's top holds 4 entries, more than the 2 the Files tab lists.");
    rmSync(worktree, { recursive: true, force: true });
    await expect(readFolder(place, "")).rejects.toThrow(`The worktree ${worktree} is gone, so Owlery cannot read its changes.`);
  });
});

describe("the file the worktree holds", () => {
  it("gives a file's whole text from the disk, and no text for a binary file, a file past the bound, a folder and a path that holds nothing (scenario 6)", async () => {
    const { worktree, place } = await workItem("Files");
    written(worktree, { "notes.md": "첫 줄\nsecond", "owl.bin": Buffer.from([1, 0, 2]), "exact.txt": "y".repeat(DIFF_FILE_BYTES), "large.txt": "y".repeat(DIFF_FILE_BYTES + 1), "dir/inside.txt": "inside\n" });
    const none = { text: null, binary: false, tooLarge: false, link: null, differs: null, edit: null, draft: null };
    // What the read says of editing a file whose text is sent is `hand-save.test.ts`'s.
    expect(await readWorktreeFile(place, "notes.md", null)).toEqual({ ...none, text: "첫 줄\nsecond", edit: expect.objectContaining({ readOnly: null }) });
    expect(await readWorktreeFile(place, "owl.bin", null)).toEqual({ ...none, binary: true });
    expect((await readWorktreeFile(place, "exact.txt", null)).text).toHaveLength(DIFF_FILE_BYTES);
    expect(await readWorktreeFile(place, "large.txt", null)).toEqual({ ...none, tooLarge: true });
    expect(await readWorktreeFile(place, "dir", null)).toEqual({ ...none, folder: true });
    expect(await readWorktreeFile(place, "missing.txt", null)).toEqual(none);
  });

  it("names a workflow file and an inspector module file as one where its text is sent, and no other file and none whose text is not sent (S8 and H2 of #350)", async () => {
    const { worktree, place } = await workItem("Drafts");
    written(worktree, { "agentory/workflows/team.json": "{", "agentory/inspectors/m.json": "", "agentory/workflows/team/guide.json": "{}", "agentory/workflows/binary.json": Buffer.from([1, 0, 2]) });
    symlinkSync("team.json", join(worktree, "agentory/workflows/linked.json"));
    const draft = async (path: string) => (await readWorktreeFile(place, path, null)).draft;
    expect(await draft("agentory/workflows/team.json")).toEqual({ kind: "workflow", name: "team" });
    expect(await draft("agentory/inspectors/m.json")).toEqual({ kind: "inspector", name: "m" });
    for (const path of ["agentory/workflows/team/guide.json", "agentory/workflows/binary.json", "agentory/workflows/linked.json", "agentory/workflows/gone.json", "README.md"]) expect(await draft(path), path).toBeNull();
  });

  it("names a link by the path it holds and reads no file through it, as a link to a file outside the worktree or to a folder shows (scenario 6, 10)", async () => {
    const { repo, worktree, place } = await workItem("Links");
    writeFileSync(join(repo, "outside.txt"), "outside\n");
    written(worktree, { "dir/inside.txt": "inside\n" });
    symlinkSync(join(repo, "outside.txt"), join(worktree, "out"));
    symlinkSync("dir", join(worktree, "alias"));
    const none = { text: null, binary: false, tooLarge: false, differs: null, edit: null, draft: null };
    expect(await readWorktreeFile(place, "out", null)).toEqual({ ...none, link: join(repo, "outside.txt") });
    expect(await readWorktreeFile(place, "alias", null)).toEqual({ ...none, link: "dir" });
    await expect(readWorktreeFile(place, "alias/inside.txt", null)).rejects.toThrow("`alias` is a link, and Owlery reads no file through a link.");
    await expect(readWorktreeFile(place, "alias/missing.txt", null)).rejects.toThrow("`alias` is a link, and Owlery reads no file through a link.");
    rmSync(worktree, { recursive: true, force: true });
    await expect(readWorktreeFile(place, "out", null)).rejects.toThrow(`The worktree ${worktree} is gone, so Owlery cannot read its changes.`);
  });

  it("says whether the file differs from the file a side holds at the path: a commit, a tree and the index, and the worktree itself, and says nothing where it is given no side or its side is gone (scenario 4)", async () => {
    const { worktree, place } = await workItem("Differs");
    const commit = committed(worktree, "files", { "same.txt": "same\n", "changes.txt": "one\n", "removed.txt": "removed\n", "large.txt": "y".repeat(DIFF_FILE_BYTES + 1), "sub/inner.txt": "inner\n" });
    const tree = git(worktree, "rev-parse", "HEAD^{tree}").trim();
    written(worktree, { "changes.txt": "two\n", "added.txt": "added\n", "large.txt": "y".repeat(DIFF_FILE_BYTES) + "z" });
    rmSync(join(worktree, "removed.txt"));
    const differs = async (path: string, since: Parameters<typeof readWorktreeFile>[2]): Promise<boolean | null> => (await readWorktreeFile(place, path, since)).differs;
    for (const side of [{ commit }, { tree }]) {
      expect(await differs("same.txt", side), JSON.stringify(side)).toBe(false);
      expect(await differs("changes.txt", side)).toBe(true);
      expect(await differs("added.txt", side)).toBe(true);
      expect(await differs("removed.txt", side)).toBe(true);
      expect(await differs("nowhere.txt", side)).toBe(false);
      // The commit holds a folder at `sub`, and the worktree holds one: neither holds a file there.
      expect(await differs("sub", side)).toBe(false);
      expect(await differs("large.txt", side)).toBeNull();
    }
    expect(await readWorktreeFile(place, "large.txt", { commit })).toMatchObject({ tooLarge: true, differs: null });
    // A commit shortened as a round's record writes it is read as the commit it names, and one that git reads as a branch's name is a side gone.
    expect(await differs("changes.txt", { commit: commit.slice(0, 8) })).toBe(true);
    expect(await differs("same.txt", { commit: commit.slice(0, 8) })).toBe(false);
    git(worktree, "branch", "beef", commit);
    expect(await differs("same.txt", { commit: "beef" })).toBeNull();
    // The index holds what was staged, which the file on disk differs from.
    git(worktree, "add", "changes.txt");
    written(worktree, { "changes.txt": "three\n" });
    expect(await differs("changes.txt", "index")).toBe(true);
    expect(await differs("same.txt", "index")).toBe(false);
    expect(await differs("added.txt", "index")).toBe(true);
    expect(await differs("changes.txt", "worktree")).toBe(false);
    expect(await differs("changes.txt", null)).toBeNull();
    expect(await differs("changes.txt", { commit: "0".repeat(40) })).toBeNull();
    expect(await differs("changes.txt", { tree: "0".repeat(40) })).toBeNull();
  });

  it("compares a file as git cleans it, so a file git checked out with CRLF and nobody changed differs from neither its commit nor the index, and one changed does (scenario 4)", async () => {
    const { repo, root } = repository();
    committed(repo, "line endings", { ".gitattributes": "*.txt text eol=crlf\n", "notes.txt": "one\ntwo\n" });
    const made = await branchedWorktree({ folder: repo, title: "Clean form", root });
    const place: DiffPlace = { worktree: made.worktree, branch: made.branch, baseCommit: made.baseCommit, baseBranch: made.baseBranch };
    expect(readFileSync(join(made.worktree, "notes.txt"), "utf8")).toBe("one\r\ntwo\r\n");
    const head = git(made.worktree, "rev-parse", "HEAD").trim();
    expect((await readWorktreeFile(place, "notes.txt", { commit: head })).differs).toBe(false);
    expect((await readWorktreeFile(place, "notes.txt", "index")).differs).toBe(false);
    written(made.worktree, { "notes.txt": "one\r\nthree\r\n" });
    expect((await readWorktreeFile(place, "notes.txt", { commit: head })).differs).toBe(true);
  });

  it("says nothing of a path the index holds unmerged, which no one file holds (scenario 4)", async () => {
    const { repo, worktree, place } = await workItem("Unmerged");
    committed(worktree, "branch side", { "both.txt": "branch\n" });
    committed(repo, "base side", { "both.txt": "base\n" });
    expect(() => git(worktree, "merge", "--quiet", "main")).toThrow();
    expect(await readWorktreeFile(place, "both.txt", "index")).toMatchObject({ differs: null });
    expect(await readWorktreeFile(place, "README.md", "index")).toMatchObject({ differs: false });
  });

  it("says nothing of whether a file differs where no line of it is drawn, a binary file, a file past the bound and a link, and does not run git's comparison for it, and compares a file whose bytes are a link's target as a file (scenario 4)", async () => {
    const { worktree, place } = await workItem("Not drawn");
    symlinkSync("README.md", join(worktree, "link"));
    written(worktree, { "file.txt": "README.md", "binary.bin": "a\0b", "large.txt": "y".repeat(DIFF_FILE_BYTES + 1) });
    const commit = committed(worktree, "not drawn", {});
    written(worktree, { "binary.bin": "c\0d", "large.txt": "y".repeat(DIFF_FILE_BYTES + 2) });
    rmSync(join(worktree, "link"));
    symlinkSync("other.md", join(worktree, "link"));
    const differs = async (path: string): Promise<boolean | null> => (await readWorktreeFile(place, path, { commit })).differs;
    expect(await differs("link")).toBeNull();
    expect(await differs("binary.bin")).toBeNull();
    expect(await differs("large.txt")).toBeNull();
    expect(await differs("README.md")).toBe(false);
    // A file whose bytes are a link's target is no link: where the commit holds a link there, the file differs.
    rmSync(join(worktree, "link"));
    written(worktree, { link: "README.md" });
    expect(await differs("link")).toBe(true);
    // A link in the worktree where the commit holds a file is a link, and says nothing.
    rmSync(join(worktree, "file.txt"));
    symlinkSync("README.md", join(worktree, "file.txt"));
    expect(await differs("file.txt")).toBeNull();
  });

  it("runs no git comparison for a file it draws no line of, so a clean filter of the path runs for a drawn file alone (scenario 4)", async () => {
    const { worktree, place } = await workItem("Not compared");
    // Outside the worktree, so the filter's mark is no entry of it. The path holds no single quote, which the filter's shell line would need escaped.
    const ran = join(worktree, "..", "clean-ran");
    git(worktree, "config", "filter.mark.clean", `touch '${ran}'; cat`);
    const commit = committed(worktree, "filtered", { ".gitattributes": "*.txt filter=mark\n*.bin filter=mark\n", "binary.bin": "a\0b", "large.txt": "y".repeat(DIFF_FILE_BYTES + 1), "small.txt": "one\n" });
    written(worktree, { "binary.bin": "c\0d", "large.txt": "y".repeat(DIFF_FILE_BYTES + 2), "small.txt": "two\n" });
    rmSync(ran, { force: true });
    expect((await readWorktreeFile(place, "large.txt", { commit })).differs).toBeNull();
    expect((await readWorktreeFile(place, "binary.bin", { commit })).differs).toBeNull();
    expect(existsSync(ran)).toBe(false);
    expect((await readWorktreeFile(place, "small.txt", { commit })).differs).toBe(true);
    expect(existsSync(ran)).toBe(true);
  });
});
