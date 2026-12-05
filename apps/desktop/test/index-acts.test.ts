// layer: process
// The index acts of a work item's Changes tab (`src/daemon/index-acts.ts`): a
// file or one hunk of the changes not staged put into git's index, and one of
// the staged changes taken out of it, each after the file's hunks are read
// again, with a stale hunk, a path the ignore rules name, an unmerged path and
// a repository inside the worktree that no submodule registers refused, and a
// registered submodule's link and a folder in a tracked file's place each
// staged as git's diff lists them. Each case runs git in a temporary
// repository's worktree and reads the index with git; the answers a `Daemon`
// sends of them over its socket are `daemon-hand-git.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { sourceFile } from "../src/daemon/diff-reads";
import { changeIndex, hunkText, sameHunk } from "../src/daemon/index-acts";
import type { DiffHunk } from "../src/shared/protocol-diff";
import { branchedWorktree, git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** The lines with the second and the eleventh changed. */
const CHANGED = LINES.map((line, at) => (at === 1 || at === 10 ? `${line}, changed` : line));

/** Writes each file under the folder, its folders made first. */
function written(folder: string, files: Record<string, string | Buffer>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
}

/** A work item's worktree on a branch of its own off `main`, whose commit holds `two.txt` of `LINES`, `.gitignore` naming `*.log` and `.env`, and the files given. */
async function workItem(files: Record<string, string | Buffer> = {}): Promise<string> {
  const { repo, root } = repository();
  const { worktree } = await branchedWorktree({ folder: repo, title: "Staged by hand", root });
  written(worktree, { "two.txt": `${LINES.join("\n")}\n`, ".gitignore": "*.log\n.env\n", ...files });
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "files");
  return worktree;
}

/** The hunks the view reads of a path in a source, as the daemon sends them. */
async function hunksOf(worktree: string, kind: "staged" | "unstaged", path: string): Promise<DiffHunk[]> {
  const body = await sourceFile({ worktree, branch: null, baseCommit: null, baseBranch: null }, { kind }, path);
  if (body.kind !== "text") throw new Error(`${path} reads as ${body.kind}`);
  return body.hunks;
}

/** What git says of the worktree's changes, a line for each path: the index's mark, then the worktree's. */
const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();

describe("the index acts of the Changes tab", () => {
  it("stages one hunk of two, so the index holds that hunk alone and the changes not staged the other, and unstages it again from the staged changes (scenarios 1 and 3)", async () => {
    const worktree = await workItem();
    written(worktree, { "two.txt": `${CHANGED.join("\n")}\n` });
    const [first, second] = await hunksOf(worktree, "unstaged", "two.txt");
    expect([first?.header, second?.header]).toEqual(["@@ -1,5 +1,5 @@", "@@ -8,5 +8,5 @@ line 7"]);
    await changeIndex(worktree, "stage", "two.txt", first!);
    expect(git(worktree, "diff", "--cached", "--unified=0", "--", "two.txt")).toContain("-line 2\n+line 2, changed\n");
    expect(git(worktree, "diff", "--cached", "--unified=0", "--", "two.txt")).not.toContain("line 11");
    const left = await hunksOf(worktree, "unstaged", "two.txt");
    expect(left.length).toBe(1);
    expect(sameHunk(left[0]!, second!)).toBe(true);
    const [staged] = await hunksOf(worktree, "staged", "two.txt");
    await changeIndex(worktree, "unstage", "two.txt", staged!);
    expect(git(worktree, "diff", "--cached", "--", "two.txt")).toBe("");
    expect(git(worktree, "diff", "--unified=0", "--", "two.txt")).toContain("+line 2, changed\n");
    expect(git(worktree, "diff", "--unified=0", "--", "two.txt")).toContain("+line 11, changed\n");
  });

  it("stages and unstages a hunk whose last line has no newline, and the hunk's text is git's own with git's note after that line (scenario 1)", async () => {
    const worktree = await workItem({ "open.txt": "one\ntwo" });
    written(worktree, { "open.txt": "one\ntwo, changed" });
    const [hunk] = await hunksOf(worktree, "unstaged", "open.txt");
    expect(hunkText(hunk!)).toBe(git(worktree, "diff", "--no-color", "--", "open.txt").split("\n").slice(4).join("\n"));
    await changeIndex(worktree, "stage", "open.txt", hunk!);
    expect(status(worktree)).toEqual(["M  open.txt"]);
    const [staged] = await hunksOf(worktree, "staged", "open.txt");
    await changeIndex(worktree, "unstage", "open.txt", staged!);
    expect(status(worktree)).toEqual([" M open.txt"]);
  });

  it("stages a whole file of each kind as the worktree holds it: modified, added from untracked, deleted, binary and too large for one hunk, and unstages a staged file whole, an added file to untracked (scenarios 3 and 4)", async () => {
    const worktree = await workItem({ "modified.txt": "one\n", "deleted.txt": "gone soon\n", "picture.bin": Buffer.from([0, 1, 2, 3]) });
    written(worktree, { "modified.txt": "one\ntwo\n", "two.txt": `${CHANGED.join("\n")}\n`, "new/untracked.txt": "new\n", "picture.bin": Buffer.from([0, 9, 9, 9]), "large.txt": `${"x".repeat(99)}\n`.repeat(22_000) });
    rmSync(join(worktree, "deleted.txt"));
    for (const path of ["modified.txt", "two.txt", "new/untracked.txt", "deleted.txt", "picture.bin", "large.txt"]) await changeIndex(worktree, "stage", path, null);
    expect(status(worktree)).toEqual(["A  large.txt", "A  new/untracked.txt", "D  deleted.txt", "M  modified.txt", "M  picture.bin", "M  two.txt"]);
    for (const path of ["modified.txt", "new/untracked.txt", "deleted.txt"]) await changeIndex(worktree, "unstage", path, null);
    expect(status(worktree)).toEqual(["?? new/untracked.txt", " D deleted.txt", "A  large.txt", " M modified.txt", "M  picture.bin", "M  two.txt"].sort());
  });

  it("stages the one hunk of an untracked file, which adds the file, and of a symbolic link (scenario 4)", async () => {
    const worktree = await workItem();
    written(worktree, { "fresh.txt": "first\nsecond\n" });
    symlinkSync("two.txt", join(worktree, "link"));
    const [hunk] = await hunksOf(worktree, "unstaged", "fresh.txt");
    await changeIndex(worktree, "stage", "fresh.txt", hunk!);
    const [link] = await hunksOf(worktree, "unstaged", "link");
    await changeIndex(worktree, "stage", "link", link!);
    expect(status(worktree)).toEqual(["A  fresh.txt", "A  link"]);
    expect(git(worktree, "ls-files", "--stage", "--", "link").startsWith("120000 ")).toBe(true);
  });

  it("refuses a hunk the file no longer holds, changed by another hand after the read, and a file the source no longer holds, and stages nothing (scenario 5)", async () => {
    const worktree = await workItem();
    written(worktree, { "two.txt": `${CHANGED.join("\n")}\n` });
    const [first] = await hunksOf(worktree, "unstaged", "two.txt");
    written(worktree, { "two.txt": `${CHANGED.map((line, at) => (at === 1 ? `${line} again` : line)).join("\n")}\n` });
    await expect(changeIndex(worktree, "stage", "two.txt", first!)).rejects.toThrow("Nothing was staged: `two.txt` changed since the view read it, and no longer holds that hunk.");
    // A hunk with the same four numbers and other lines is no hunk the file holds.
    const moved = { ...first!, lines: first!.lines.map((line) => ({ ...line, text: `${line.text}!` })) };
    await expect(changeIndex(worktree, "stage", "two.txt", moved)).rejects.toThrow("no longer holds that hunk");
    await expect(changeIndex(worktree, "unstage", "two.txt", first!)).rejects.toThrow("Nothing was unstaged: `two.txt` changed since the view read it, and no longer holds that hunk.");
    await expect(changeIndex(worktree, "stage", "LINES.txt", null)).rejects.toThrow("Nothing was staged: the changes not staged no longer hold `LINES.txt`.");
    await expect(changeIndex(worktree, "unstage", "two.txt", null)).rejects.toThrow("Nothing was unstaged: the staged changes no longer hold `two.txt`.");
    expect(status(worktree)).toEqual([" M two.txt"]);
  });

  it("refuses to stage a path the ignore rules name, untracked or tracked, a whole file or a hunk of it, and names the path (scenario 6)", async () => {
    const worktree = await workItem();
    written(worktree, { ".env": "SECRET=1\n", "kept.log": "one\n" });
    git(worktree, "add", "--force", "kept.log");
    git(worktree, "commit", "--quiet", "-m", "a tracked file the rules name");
    written(worktree, { "kept.log": "two\n" });
    const ignored = (path: string): string => `Nothing was staged: the repository's ignore rules name \`${path}\`, and Owlery stages no path they name.`;
    await expect(changeIndex(worktree, "stage", ".env", null)).rejects.toThrow(ignored(".env"));
    const [hunk] = await hunksOf(worktree, "unstaged", "kept.log");
    await expect(changeIndex(worktree, "stage", "kept.log", hunk!)).rejects.toThrow(ignored("kept.log"));
    await expect(changeIndex(worktree, "stage", "kept.log", null)).rejects.toThrow(ignored("kept.log"));
    expect(status(worktree)).toEqual([" M kept.log"]);
  });

  it("refuses an unmerged path, whose whole-file act would resolve it, and a repository inside the worktree, and changes nothing", async () => {
    const worktree = await workItem({ "both.txt": "base\n" });
    written(worktree, { "both.txt": "ours\n" });
    // The three stages of a conflict with no merge under way, as a stash's pop that conflicts leaves them.
    const blob = git(worktree, "hash-object", "-w", "both.txt").trim();
    execFileSync("git", ["update-index", "--index-info"], { cwd: worktree, input: [`0 ${"0".repeat(40)}\tboth.txt`, ...[1, 2, 3].map((stage) => `100644 ${blob} ${String(stage)}\tboth.txt`)].join("\n") + "\n" });
    const before = git(worktree, "ls-files", "--stage");
    const unmerged = (verb: string): string => `Nothing was ${verb}: \`both.txt\` is unmerged, and Owlery leaves a conflict to the person's own git.`;
    await expect(changeIndex(worktree, "stage", "both.txt", null)).rejects.toThrow(unmerged("staged"));
    await expect(changeIndex(worktree, "unstage", "both.txt", null)).rejects.toThrow(unmerged("unstaged"));
    expect(git(worktree, "ls-files", "--stage")).toBe(before);
    git(worktree, "init", "--quiet", "inner");
    written(worktree, { "inner/file.txt": "inner\n" });
    await expect(changeIndex(worktree, "stage", "inner", null)).rejects.toThrow("Nothing was staged: `inner` is a repository of its own inside the worktree, which Owlery does not stage.");
    expect(git(worktree, "ls-files", "--stage")).toBe(before);
  });

  it("stages a registered submodule whole by moving its link to the commit its folder holds, as its hunk's act does, and unstages it whole back to the link it had", async () => {
    const worktree = await workItem();
    const origin = mkdtempSync(join(tmpdir(), "owlery-submodule-"));
    cleanups.push(() => rmSync(origin, { recursive: true, force: true }));
    const identity = ["-c", "user.name=A Person", "-c", "user.email=person@example.invalid"];
    git(origin, "init", "--quiet");
    git(origin, ...identity, "commit", "--quiet", "--allow-empty", "-m", "first");
    git(worktree, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", origin, "sub");
    git(worktree, "commit", "--quiet", "-m", "a submodule");
    const first = git(worktree, "rev-parse", "HEAD:sub").trim();
    git(join(worktree, "sub"), ...identity, "commit", "--quiet", "--allow-empty", "-m", "moved");
    const moved = git(join(worktree, "sub"), "rev-parse", "HEAD").trim();
    await changeIndex(worktree, "stage", "sub", null);
    expect(git(worktree, "ls-files", "--stage", "--", "sub")).toBe(`160000 ${moved} 0\tsub\n`);
    await changeIndex(worktree, "unstage", "sub", null);
    expect(git(worktree, "ls-files", "--stage", "--", "sub")).toBe(`160000 ${first} 0\tsub\n`);
    // git's diff of the moved link is one hunk, `-Subproject commit` and `+Subproject commit`, whose act moves the link the same way.
    const [hunk] = await hunksOf(worktree, "unstaged", "sub");
    await changeIndex(worktree, "stage", "sub", hunk!);
    expect(git(worktree, "ls-files", "--stage", "--", "sub")).toBe(`160000 ${moved} 0\tsub\n`);
  });

  it("stages the removal alone of a tracked file whose place a folder took, as the changes not staged list it, and nothing of the folder", async () => {
    const worktree = await workItem();
    rmSync(join(worktree, "two.txt"));
    written(worktree, { "two.txt/inner.txt": "inner\n" });
    await changeIndex(worktree, "stage", "two.txt", null);
    expect(git(worktree, "diff", "--cached", "--name-status")).toBe("D\ttwo.txt\n");
    expect(status(worktree)).toEqual(["?? two.txt/inner.txt", "D  two.txt"]);
  });
});
