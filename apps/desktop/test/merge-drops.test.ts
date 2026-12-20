// layer: process
// The reading of what a merge dropped (`src/daemon/merge-drops.ts`, #825's
// H1, A3 to A6): each run of lines the merged commit inserted that the
// result does not hold, read for a merge under way from its staged content
// and for the merge commit made from it, which agree; a run moved elsewhere
// still named, a line changed in place not named, the paths it cannot read,
// why it reads nothing, and that it leaves the refs, the index, `HEAD` and
// the files of the worktree as they stood. Each case copies one world of
// real git.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { mergeDrops } from "../src/daemon/merge-drops";
import { parentCountSays } from "../src/daemon/merge-resolution";
import type { Cleanups } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The lines given, each ended. */
const text = (...lines: string[]): string => lines.map((line) => `${line}\n`).join("");

/** Writes the files given, each with its text or bytes, stages them and commits what is staged on the branch checked out, and gives the commit. */
function commitFiles(repo: string, files: Record<string, string | Buffer>, subject: string): string {
  for (const [path, content] of Object.entries(files)) writeFileSync(join(repo, path), content);
  git(repo, "add", "--", ...Object.keys(files));
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** The six lines the shared commit's `cases.txt` holds. */
const SIX = ["first", "second", "third", "fourth", "fifth", "sixth"];

/**
 * A repository whose branch `work`, checked out, and `main` left the commit
 * `shared`, with branches to merge into `work`.
 *
 * On `main`, `a` inserts two lines after the second of `cases.txt`, `b` a
 * third after them, and `kept` merges the branch `x`, cut from the commit
 * `o` before `shared`, keeping the line `z` of `f.txt` that `o` added and
 * `shared` removed, so `git blame` gives `z` to `o`, a commit `shared` holds.
 * `main` also changes the line `y` of `other.txt` in place and the bytes of
 * `picture.bin`, and `b` adds `added.txt`. `work` inserts its own line where `main` inserted in
 * `cases.txt` and in `f.txt`, and changes `y` and `picture.bin` too, so a
 * merge of `main` stops in conflict at all four.
 *
 * `side` and `side2` each add a file of their own, `apart` shares no commit
 * with `work`, and `cross-a` and `cross-b` each merged the other's first
 * commit, so they share two.
 */
function dropWorld() {
  const made = temporaryRepository();
  const { repo } = made;
  const o = commitFiles(repo, { "f.txt": text("a", "z", "b") }, "o adds z");
  const shared = commitFiles(repo, { "f.txt": text("a", "b"), "cases.txt": text(...SIX), "other.txt": text("x", "y"), "picture.bin": Buffer.from([0, 1, 2, 0, 3]) }, "shared");
  git(repo, "checkout", "--quiet", "-b", "x", o);
  commitFiles(repo, { "g.txt": text("g") }, "x adds g");
  git(repo, "checkout", "--quiet", "main");
  const a = commitFiles(repo, { "cases.txt": text("first", "second", "base case A1", "base case A2", "third", "fourth", "fifth", "sixth") }, "a");
  const b = commitFiles(repo, { "cases.txt": text("first", "second", "base case A1", "base case A2", "base case B", "third", "fourth", "fifth", "sixth"), "other.txt": text("x", "y on base"), "picture.bin": Buffer.from([0, 9, 9, 0]), "added.txt": text("new one", "new two") }, "b");
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "x"], { cwd: repo, stdio: "pipe" });
  } catch {
    // The merge stops only where it is in conflict, and it is not.
  }
  const kept = commitFiles(repo, { "f.txt": text("a", "z", "b") }, "merge x, keeping z");
  for (const [branch, file] of [
    ["side", "side.txt"],
    ["side2", "side2.txt"],
    ["cross-a", "ca.txt"],
    ["cross-b", "cb.txt"],
  ] as const) {
    git(repo, "checkout", "--quiet", "-b", branch, shared);
    commitFiles(repo, { [file]: text(branch) }, branch);
  }
  git(repo, "checkout", "--quiet", "cross-a");
  git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "cross-b~0");
  git(repo, "checkout", "--quiet", "cross-b");
  git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "cross-a~1");
  git(repo, "checkout", "--quiet", "--orphan", "apart");
  git(repo, "rm", "--quiet", "-r", "--cached", ".");
  commitFiles(repo, { "apart.txt": text("apart") }, "apart");
  git(repo, "clean", "--quiet", "-f", "-d");
  git(repo, "checkout", "--quiet", "-f", "-b", "work", shared);
  commitFiles(repo, { "cases.txt": text("first", "second", "work case", "third", "fourth", "fifth", "sixth"), "f.txt": text("a", "w", "b"), "other.txt": text("x", "y on work"), "picture.bin": Buffer.from([0, 7, 0]) }, "work");
  return { base: made.base, repo, shared, a, b, o, kept };
}

const dropping = world(dropWorld);

/** Starts a merge of the branches given into `work`, which may stop in conflict, and leaves it under way. */
function startMerge(repo: string, ...branches: string[]): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "--allow-unrelated-histories", ...branches], { cwd: repo, stdio: "pipe" });
  } catch {
    // A conflict leaves the merge under way for the case to resolve.
  }
}

/** Writes each file of a resolution, in a folder it makes where the path names one, removes each path given null, and stages everything. */
function stage(repo: string, files: Record<string, string | Buffer | null>): void {
  for (const [path, content] of Object.entries(files)) {
    if (content === null) {
      rmSync(join(repo, path), { force: true });
      continue;
    }
    mkdirSync(join(repo, path, ".."), { recursive: true });
    writeFileSync(join(repo, path), content);
  }
  git(repo, "add", "--all");
}

/** The resolution that takes the branch's side of `cases.txt`, `f.txt` and `other.txt`, and the merged side of `picture.bin`, where git's own merge keeps the branch's bytes, removes `added.txt`, and adds a file in the merge. */
const BRANCH_SIDE = {
  "added.txt": null,
  "cases.txt": text("first", "second", "work case", "third", "fourth", "fifth", "sixth"),
  "f.txt": text("a", "w", "b"),
  "other.txt": text("x", "y on work"),
  "picture.bin": Buffer.from([0, 9, 9, 0]),
  "a folder/new file.txt": text("added in the merge"),
};

/** What a test must leave as it stood: every ref with its commit, `HEAD`, the index's bytes, the status, what is under way, and each file of the worktree outside `.git` with its bytes' hash. */
function standing(repo: string): unknown {
  const files = (folder: string): [string, string][] =>
    readdirSync(folder).flatMap((name): [string, string][] => {
      const path = join(folder, name);
      if (name === ".git") return [];
      return statSync(path).isDirectory() ? files(path) : [[relative(repo, path), createHash("sha256").update(readFileSync(path)).digest("hex")]];
    });
  const gitFolder = join(repo, ".git");
  return {
    refs: git(repo, "for-each-ref", "--format=%(refname) %(objectname)"),
    head: [git(repo, "symbolic-ref", "HEAD"), git(repo, "rev-parse", "HEAD")],
    index: createHash("sha256").update(readFileSync(join(gitFolder, "index"))).digest("hex"),
    // A status that refreshes the index writes it, so it takes no lock and writes nothing.
    status: git(repo, "--no-optional-locks", "status", "--porcelain=v2", "--untracked-files=all"),
    underWay: ["MERGE_HEAD", "MERGE_MSG", "AUTO_MERGE", "ORIG_HEAD"].filter((name) => existsSync(join(gitFolder, name))),
    files: files(repo).sort(),
  };
}

describe("what a merge dropped", () => {
  it("names each run of lines the merged commit inserted that the staged result does not hold, a file it removed among them and a file's unstaged edit read as staged, with its path, its lines' numbers in the merged commit's file, its lines and the merged side's commits that added them, none where blame names only a commit the shared commit holds; not a line it changed in place; the paths it cannot read; and the same for the merge commit made from it (A3, A5)", async () => {
    const w = await dropping.copy(cleanups);
    const main = git(w.repo, "rev-parse", "main").trim();
    startMerge(w.repo, "main");
    stage(w.repo, BRANCH_SIDE);
    // The file holds the inserted lines again, unstaged, and the reading reads the staged content, which a commit takes.
    writeFileSync(join(w.repo, "cases.txt"), text("first", "second", "work case", "base case A1", "base case A2", "base case B", "third", "fourth", "fifth", "sixth"));
    const before = standing(w.repo);
    const expected = {
      merged: main,
      runs: [
        { path: "added.txt", first: 1, last: 2, lines: ["new one", "new two"], commits: [w.b] },
        { path: "cases.txt", first: 3, last: 5, lines: ["base case A1", "base case A2", "base case B"], commits: [w.a, w.b] },
        { path: "f.txt", first: 2, last: 2, lines: ["z"], commits: [] },
      ],
      notRead: [
        { path: "a folder/new file.txt", why: "in neither side" },
        { path: "picture.bin", why: "no lines" },
      ],
      why: null,
    };
    expect(await mergeDrops(w.repo)).toEqual(expected);
    // Read again, from a folder below the top, it gives the same and still changes nothing.
    expect(await mergeDrops(join(w.repo, "a folder"))).toEqual(expected);
    expect(standing(w.repo)).toEqual(before);
    git(w.repo, "commit", "--quiet", "--no-edit");
    expect(await mergeDrops(w.repo, "HEAD")).toEqual(expected);
  });

  it("names nothing where the result holds every inserted line, and for a merge git made alone (A2's reading)", async () => {
    const w = await dropping.copy(cleanups);
    const main = git(w.repo, "rev-parse", "main").trim();
    startMerge(w.repo, "main");
    stage(w.repo, { ...BRANCH_SIDE, "added.txt": text("new one", "new two"), "cases.txt": text("first", "second", "work case", "base case A1", "base case A2", "base case B", "third", "fourth", "fifth", "sixth"), "f.txt": text("a", "w", "z", "b") });
    expect(await mergeDrops(w.repo)).toEqual({ merged: main, runs: [], notRead: [{ path: "a folder/new file.txt", why: "in neither side" }, { path: "picture.bin", why: "no lines" }], why: null });
    git(w.repo, "merge", "--abort");
    const side = git(w.repo, "rev-parse", "side").trim();
    startMerge(w.repo, "side");
    expect(await mergeDrops(w.repo)).toEqual({ merged: side, runs: [], notRead: [], why: null });
    git(w.repo, "commit", "--quiet", "--no-edit");
    expect(await mergeDrops(w.repo, "HEAD")).toEqual({ merged: side, runs: [], notRead: [], why: null });
  });

  it("names a run the result holds at another place of its file or in another file, guessing no move (A4)", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "main");
    stage(w.repo, { ...BRANCH_SIDE, "cases.txt": text("first", "second", "work case", "third", "fourth", "fifth", "sixth", "base case A1", "base case A2", "base case B"), "moved.txt": text("z") });
    const read = await mergeDrops(w.repo);
    expect(read.runs.map(({ path, first, last }) => [path, first, last])).toEqual([
      ["added.txt", 1, 2],
      ["cases.txt", 3, 5],
      ["f.txt", 2, 2],
    ]);
    expect(read.notRead).toContainEqual({ path: "moved.txt", why: "in neither side" });
  });

  it("reads the path a resolution moved a file away from, with no rename paired, before and after the commit", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "main");
    // The file the merged side added stays whole and moves, which git's rename detection pairs with the path it left.
    stage(w.repo, { ...BRANCH_SIDE, "added.txt": text("new one", "new two") });
    git(w.repo, "mv", "added.txt", "moved added.txt");
    const read = await mergeDrops(w.repo);
    expect(read.runs.map(({ path, first, last }) => [path, first, last])).toEqual([
      ["added.txt", 1, 2],
      ["cases.txt", 3, 5],
      ["f.txt", 2, 2],
    ]);
    expect(read.notRead).toContainEqual({ path: "moved added.txt", why: "in neither side" });
    git(w.repo, "commit", "--quiet", "--no-edit");
    expect(await mergeDrops(w.repo, "HEAD")).toEqual(read);
  });

  it("lists a submodule's pointer the resolution added, under a repository's configuration that hides one, before and after the commit", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "main");
    stage(w.repo, BRANCH_SIDE);
    git(w.repo, "update-index", "--add", "--cacheinfo", `160000,${w.shared},pointer`);
    git(w.repo, "config", "diff.ignoreSubmodules", "all");
    const read = await mergeDrops(w.repo);
    expect(read.notRead).toContainEqual({ path: "pointer", why: "in neither side" });
    git(w.repo, "commit", "--quiet", "--no-edit");
    expect(await mergeDrops(w.repo, "HEAD")).toEqual(read);
  });

  it("reads nothing, and says why, for a folder in no repository, no merge under way, a path still in conflict, a merge of two commits, sides that share no commit or two, a commit of one parent, and a name git cannot read (A6)", async () => {
    const w = await dropping.copy(cleanups);
    const none = (why: string) => ({ merged: null, runs: [], notRead: [], why });
    const outside = realpathSync(mkdtempSync(join(tmpdir(), "owlery-no-repository-")));
    cleanups.push(() => removeFolder(outside));
    expect((await mergeDrops(outside)).why).toMatch(/^fatal: not a git repository/u);
    expect(await mergeDrops(w.repo)).toEqual(none("no merge is under way in this worktree"));
    startMerge(w.repo, "main");
    expect(await mergeDrops(w.repo)).toEqual(none("the merge under way still holds a path in conflict: `cases.txt`, `f.txt`, `other.txt`, `picture.bin`"));
    git(w.repo, "merge", "--abort");
    startMerge(w.repo, "side", "side2");
    expect(await mergeDrops(w.repo)).toEqual(none("the merge under way merges 2 commits, and the reading reads a merge of one commit"));
    git(w.repo, "merge", "--abort");
    startMerge(w.repo, "apart");
    expect(await mergeDrops(w.repo)).toEqual(none("the two sides share no commit"));
    git(w.repo, "merge", "--abort");
    git(w.repo, "checkout", "--quiet", "cross-a");
    startMerge(w.repo, "cross-b");
    expect(await mergeDrops(w.repo)).toEqual(none("the two sides share 2 commits, and the reading reads a merge whose sides share one"));
    expect(await mergeDrops(w.repo, "work")).toEqual(none(parentCountSays(1)));
    const unknown = await mergeDrops(w.repo, "d".repeat(40));
    expect(unknown).toMatchObject({ merged: null, runs: [], notRead: [] });
    expect(unknown.why).toMatch(/^fatal: /u);
  });

  it("gives the first line git wrote to its error output where any command of the reading fails, and no run and no path", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "main");
    stage(w.repo, BRANCH_SIDE);
    git(w.repo, "commit", "--quiet", "--no-edit");
    const merge = git(w.repo, "rev-parse", "HEAD").trim();
    // The reading of the commit is asked by a branch's name, so its id stands in the diff to the commit alone.
    git(w.repo, "branch", "the-merge");
    git(w.repo, "reset", "--quiet", "--hard", "HEAD~1");
    startMerge(w.repo, "main");
    stage(w.repo, BRANCH_SIDE);
    const bin = join(w.base, "failing-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    // Fails each command whose arguments hold every word `OWLERY_FAIL_ON` names.
    standIn(
      join(bin, "git"),
      [
        "every=1",
        `for w in $OWLERY_FAIL_ON; do found=0; for a in "$@"; do [ "$a" = "$w" ] && found=1; done; [ "$found" = 1 ] || every=0; done`,
        `[ "$every" = 1 ] && { echo "fatal: $OWLERY_FAIL_ON failed" >&2; echo "a second line" >&2; exit 128; }`,
        `exec '${real}' "$@"`,
      ].join("\n"),
    );
    const main = git(w.repo, "rev-parse", "main").trim();
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? ""}`;
    try {
      // The words of each entry stand together in one command of the reading alone: the top, the shared commit, git's own merge, the paths in conflict, the paths that differ from it, each side's paths, the count of lines, the diff from the shared commit, the commit's paths, the commit's parents, the diff to the commit, and the blame.
      for (const [word, read] of [
        ["--show-toplevel", undefined],
        ["merge-base", undefined],
        ["merge-tree", undefined],
        ["ls-files", undefined],
        ["--cached", undefined],
        [`ls-tree ${w.shared}`, undefined],
        [`ls-tree ${main}`, undefined],
        ["--numstat", undefined],
        ["-U0", undefined],
        ["--remerge-diff --no-renames", "the-merge"],
        ["the-merge^2", "the-merge"],
        [merge, "the-merge"],
        ["blame", undefined],
      ] as const) {
        process.env.OWLERY_FAIL_ON = word;
        expect([word, await mergeDrops(w.repo, read)]).toEqual([word, { merged: null, runs: [], notRead: [], why: `fatal: ${word} failed` }]);
      }
    } finally {
      delete process.env.OWLERY_FAIL_ON;
      if (path === undefined) delete process.env.PATH;
      else process.env.PATH = path;
    }
  });
});
