// layer: process
// The test of a merge (`src/daemon/merge-tree.ts`, #683's H1, A3 and A5):
// whether git can merge one commit into another with no conflict, at which
// paths it cannot, or that it gave no answer, read from `git merge-tree
// --write-tree` on a repository of real git, and that the test leaves the
// refs, the index, `HEAD` and the files of the worktree as they stood. The
// answer from what git gave alone is a call of `mergeTestOf`, and a git that
// knows no `--write-tree` or does not end is a stand-in first on `PATH`.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { mergeTestOf, testMerge } from "../src/daemon/merge-tree";
import type { Cleanups } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Commits the files given, each with its text, on the branch checked out in the folder, and gives the commit. */
function commitFiles(folder: string, files: Record<string, string>, subject: string): string {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(folder, path), text);
  git(folder, "add", "--", ...Object.keys(files));
  git(folder, "commit", "--quiet", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/**
 * A repository whose branch `work`, checked out, changed `a.txt` and
 * `b c.txt` of `main` and added `work.txt`, with three commits to merge into
 * it: `clean`, cut from `main`, adds a file of its own; `conflict`, cut from
 * `main`, changes both files the branch changed, the second named with a
 * space; `apart` shares no commit with the branch. The worktree holds a staged
 * edit of `README.md`, an edit of `work.txt` that is not staged, and the
 * untracked file `loose.txt`.
 */
function mergeWorld() {
  const made = temporaryRepository();
  const { repo } = made;
  commitFiles(repo, { "a.txt": "one\n", "b c.txt": "two\n" }, "main");
  git(repo, "checkout", "--quiet", "-b", "clean");
  const clean = commitFiles(repo, { "clean.txt": "clean\n" }, "clean");
  git(repo, "checkout", "--quiet", "-b", "conflict", "main");
  const conflict = commitFiles(repo, { "b c.txt": "base\n", "a.txt": "base\n" }, "conflict");
  git(repo, "checkout", "--quiet", "--orphan", "apart");
  git(repo, "rm", "--quiet", "-r", "--cached", ".");
  const apart = commitFiles(repo, { "apart.txt": "apart\n" }, "apart");
  git(repo, "clean", "--quiet", "-f");
  git(repo, "checkout", "--quiet", "-f", "-b", "work", "main");
  const work = commitFiles(repo, { "a.txt": "work\n", "b c.txt": "work\n", "work.txt": "work\n" }, "work");
  writeFileSync(join(repo, "README.md"), "a staged edit\n");
  git(repo, "add", "README.md");
  writeFileSync(join(repo, "work.txt"), "an edit\n");
  writeFileSync(join(repo, "loose.txt"), "untracked\n");
  return { base: made.base, repo, work, clean, conflict, apart };
}

const merging = world(mergeWorld);

/** What a test must leave as it stood: every ref with its commit, `HEAD`, the index's bytes, the status, and each file of the worktree outside `.git` with its text. */
function standing(repo: string): unknown {
  const files = (folder: string): [string, string][] =>
    readdirSync(folder).flatMap((name): [string, string][] => {
      const path = join(folder, name);
      if (name === ".git") return [];
      return statSync(path).isDirectory() ? files(path) : [[relative(repo, path), readFileSync(path, "utf8")]];
    });
  const gitFolder = join(repo, ".git");
  return {
    refs: git(repo, "for-each-ref", "--format=%(refname) %(objectname)"),
    head: [git(repo, "symbolic-ref", "HEAD"), git(repo, "rev-parse", "HEAD")],
    index: createHash("sha256").update(readFileSync(join(gitFolder, "index"))).digest("hex"),
    // A status that refreshes the index writes it, so it takes no lock and writes nothing.
    status: git(repo, "--no-optional-locks", "status", "--porcelain=v2", "--untracked-files=all"),
    underWay: ["MERGE_HEAD", "AUTO_MERGE", "ORIG_HEAD"].filter((name) => existsSync(join(gitFolder, name))),
    files: files(repo).sort(),
  };
}

describe("the test of a merge on real git", () => {
  it("answers that git can merge a commit that touches no line the branch changed, that it cannot at each path in conflict, once each and in git's order, a path with a space among them, and that it gave no answer for a history the branch shares no commit with, or a commit the repository does not hold; and leaves the refs, the index, HEAD and the files of the worktree as they stood (A3, A5)", async () => {
    const w = await merging.copy(cleanups);
    const before = standing(w.repo);
    expect(await testMerge(w.repo, w.work, w.clean)).toEqual({ merges: true });
    expect(await testMerge(w.repo, w.work, w.conflict)).toEqual({ merges: false, paths: ["a.txt", "b c.txt"] });
    expect(await testMerge(w.repo, w.work, w.apart)).toEqual({ merges: null, why: "fatal: refusing to merge unrelated histories" });
    expect(await testMerge(w.repo, w.work, "f".repeat(40))).toEqual({ merges: null, why: `merge-tree: ${"f".repeat(40)} - not something we can merge` });
    expect(standing(w.repo)).toEqual(before);
  });

  it("gives no answer, with git's first line, from a git that knows no --write-tree, with the bound it ran past from one that does not end, which it ends, and with why no git started (A5)", async () => {
    const w = await merging.copy(cleanups);
    const old = join(w.base, "old");
    standIn(join(w.base, "git"), "exec sleep 5");
    standIn(old, ["echo \"error: unknown option \\`write-tree'\" >&2", "echo 'usage: git merge-tree [--write-tree] <branch1> <branch2>' >&2", "exit 129"].join("\n"));
    const path = process.env.PATH;
    try {
      process.env.PATH = `${w.base}:${path ?? ""}`;
      const started = Date.now();
      expect(await testMerge(w.repo, w.work, w.clean, 300)).toEqual({ merges: null, why: "git merge-tree did not end in 0.3 seconds and was ended" });
      expect(Date.now() - started).toBeLessThan(4000);
      writeFileSync(join(w.base, "git.body"), readFileSync(`${old}.body`, "utf8"));
      expect(await testMerge(w.repo, w.work, w.clean)).toEqual({ merges: null, why: "error: unknown option `write-tree'" });
      // A folder that is gone starts no git.
      expect(await testMerge(join(w.base, "gone"), w.work, w.clean)).toEqual({ merges: null, why: "spawn git ENOENT" });
    } finally {
      process.env.PATH = path;
    }
  });
});

describe("the answer of the test from what git gave", () => {
  const TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

  it("reads git can merge from exit 0 alone, and git cannot from exit 1 with a tree's id first, each path once, of SHA-1 or SHA-256", () => {
    expect(mergeTestOf({ code: 0, out: `${TREE}\0`, err: "", failure: null })).toEqual({ merges: true });
    expect(mergeTestOf({ code: 1, out: `${TREE}\0x\0y z\0x\0`, err: "", failure: null })).toEqual({ merges: false, paths: ["x", "y z"] });
    expect(mergeTestOf({ code: 1, out: `${"a".repeat(64)}\0x\0`, err: "", failure: null })).toEqual({ merges: false, paths: ["x"] });
  });

  it("gives no answer for exit 1 without a tree's id first, any other exit, a git that did not run, and names why: the failure, else git's first line that is not empty, else the exit code (A5)", () => {
    expect(mergeTestOf({ code: 1, out: "", err: "\nmerge-tree: nope - not something we can merge\nmore\n", failure: null })).toEqual({ merges: null, why: "merge-tree: nope - not something we can merge" });
    expect(mergeTestOf({ code: 1, out: `${TREE.slice(1)}\0x\0`, err: "", failure: null })).toEqual({ merges: null, why: "git merge-tree exited with 1" });
    expect(mergeTestOf({ code: 128, out: "", err: "fatal: refusing to merge unrelated histories\n", failure: null })).toEqual({ merges: null, why: "fatal: refusing to merge unrelated histories" });
    expect(mergeTestOf({ code: null, out: `${TREE}\0`, err: "words", failure: "spawn git ENOENT" })).toEqual({ merges: null, why: "spawn git ENOENT" });
    expect(mergeTestOf({ code: 0, out: "", err: "", failure: "ended" })).toEqual({ merges: null, why: "ended" });
  });
});
