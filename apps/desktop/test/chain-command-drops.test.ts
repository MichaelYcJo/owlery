// layer: process
// The chain command's `drops` (`src/daemon/chain-command-drops.ts`, #825's
// H2, A1, A2, A6 and A7): it prints, as one JSON object, each run of lines
// the merged commit inserted that the staged result of the merge under way
// does not hold, the paths the reading does not read, and each tracked path
// whose file differs from what is staged; names nothing where nothing was
// dropped; refuses, with one sentence and no JSON, where it reads nothing;
// and leaves the refs, the index, `HEAD` and the files of the worktree as
// they stood; and the paragraph of the role bundle's `skills/inspection/SKILL.md`
// that has a pane's session run it names each key it prints. What the
// reading names, line by line, is `merge-drops.test.ts`'s. Each case calls the command in its own process in
// a copy of one world of real git, and starts no agent.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { chainCommand } from "../src/daemon/chain-command";
import { type CommandEnd, USAGE } from "../src/daemon/chain-command-here";
import { BUNDLE } from "./chain-command-run";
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

/** Writes the files given, stages them and commits on the branch checked out, and gives the commit. */
function commitFiles(repo: string, files: Record<string, string>, subject: string): string {
  for (const [path, content] of Object.entries(files)) writeFileSync(join(repo, path), content);
  git(repo, "add", "--", ...Object.keys(files));
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** The lines of `cases.txt` the branch `work` holds after its commit. */
const WORK_CASES = text("first", "second", "work case", "third", "fourth");

/**
 * A repository whose branch `work`, checked out, and the branch `base` left
 * the commit `shared` of `main`. `base`'s commit `added` inserts two cases
 * after the second line of `cases.txt`, where `work` inserts its own, so a
 * merge of `base` stops in conflict there. `side` and `side2` each add a file
 * of their own, `apart` shares no commit with `work`, and `cross-a` and
 * `cross-b` each merged the other's first commit, so they share two.
 */
function dropsWorld() {
  const made = temporaryRepository();
  const { repo } = made;
  const shared = commitFiles(repo, { "cases.txt": text("first", "second", "third", "fourth"), "1 other.txt": text("other") }, "shared");
  git(repo, "checkout", "--quiet", "-b", "base");
  const added = commitFiles(repo, { "cases.txt": text("first", "second", "base case one", "base case two", "third", "fourth") }, "base adds two cases");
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
  mkdirSync(join(repo, "a folder"));
  commitFiles(repo, { "cases.txt": WORK_CASES, "a folder/kept.txt": text("kept") }, "work adds its case");
  return { base: made.base, repo, added };
}

const dropping = world(dropsWorld);

/** Starts a merge of the branches given into the branch checked out, which may stop in conflict, and leaves it under way. */
function startMerge(repo: string, ...branches: string[]): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "--allow-unrelated-histories", ...branches], { cwd: repo, stdio: "pipe" });
  } catch {
    // A conflict leaves the merge under way for the case to resolve.
  }
}

/** Runs the chain command in `cwd` with `args`, as a pane's session runs it, beside no bundle. */
const drops = (cwd: string, args: string[] = []): Promise<CommandEnd> => chainCommand(["drops", ...args], { cwd, env: { PATH: process.env.PATH }, bundleDir: undefined, version: undefined, now: () => 0, say: () => {} });

/** What `drops` printed as its JSON object, where it printed one line and nothing on its error output. */
function printed(end: CommandEnd): unknown {
  expect(end.code, end.err).toBe(0);
  expect(end.err).toBe("");
  expect(end.out.endsWith("\n") && end.out.split("\n").length === 2).toBe(true);
  return JSON.parse(end.out);
}

/** A refusal: exit 1, nothing on the output, and the sentence given on the error output. */
const refusal = (sentence: string): CommandEnd => ({ code: 1, out: "", err: `${sentence}\n` });

/** What a run must leave as it stood: every ref with its commit, `HEAD`, the index's bytes, the status, what is under way, and each file of the worktree outside `.git` with its bytes' hash. */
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

describe("the chain command's drops", () => {
  it("prints, for a merge under way whose staged result lacks the lines the merged commit inserted, the merged commit, each run with its path, its lines' numbers, its lines and its commits, the paths not read, and each tracked path whose file differs from what is staged; the same again from a folder below the top, writing no ref, no index and no file, an index a refresh would rewrite among them; and the bundle's paragraph that has a pane's session run it names each key it prints (A1, A7, A12)", async () => {
    const w = await dropping.copy(cleanups);
    const base = git(w.repo, "rev-parse", "base").trim();
    startMerge(w.repo, "base");
    writeFileSync(join(w.repo, "cases.txt"), WORK_CASES);
    writeFileSync(join(w.repo, "new.txt"), text("written in the merge"));
    git(w.repo, "add", "--all");
    // A tracked file renamed in the merge and edited after the staging, which a commit of what is staged does not hold, and a staged file whose time alone moved, which a refresh of the index would write.
    git(w.repo, "mv", "1 other.txt", "other moved.txt");
    writeFileSync(join(w.repo, "other moved.txt"), text("other, edited"));
    const later = new Date(Date.now() + 60_000);
    utimesSync(join(w.repo, "a folder/kept.txt"), later, later);
    const before = standing(w.repo);
    const expected = {
      merged: base,
      runs: [{ path: "cases.txt", first: 3, last: 4, lines: ["base case one", "base case two"], commits: [w.added] }],
      notRead: [
        { path: "new.txt", why: "in neither side" },
        { path: "other moved.txt", why: "in neither side" },
      ],
      unstaged: ["other moved.txt"],
    };
    expect(printed(await drops(w.repo))).toEqual(expected);
    expect(printed(await drops(join(w.repo, "a folder")))).toEqual(expected);
    expect(standing(w.repo)).toEqual(before);
    // The paragraph of the bundle's document that has a pane's session run `drops` names each key it prints.
    const paragraph = readFileSync(join(BUNDLE, "skills/inspection/SKILL.md"), "utf8").split(/\n\s*\n/u).find((part) => part.startsWith("**A merge you resolved names what it dropped")) ?? "";
    for (const key of [...Object.keys(expected), ...Object.keys(expected.runs[0] ?? {}), ...Object.keys(expected.notRead[0] ?? {})]) expect(paragraph, key).toContain(`\`${key}\``);
  });

  it("names no run where the staged result holds every line the merged commit inserted, and none for a merge git made alone and left uncommitted (A2)", async () => {
    const w = await dropping.copy(cleanups);
    const base = git(w.repo, "rev-parse", "base").trim();
    startMerge(w.repo, "base");
    writeFileSync(join(w.repo, "cases.txt"), text("first", "second", "work case", "base case one", "base case two", "third", "fourth"));
    git(w.repo, "add", "--all");
    expect(printed(await drops(w.repo))).toEqual({ merged: base, runs: [], notRead: [], unstaged: [] });
    git(w.repo, "merge", "--abort");
    const side = git(w.repo, "rev-parse", "side").trim();
    startMerge(w.repo, "side");
    expect(printed(await drops(w.repo))).toEqual({ merged: side, runs: [], notRead: [], unstaged: [] });
  });

  it("names both paths of a tracked file moved in the merge and not staged, whose new path stands in the index as one to add (#583, A12)", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "side");
    renameSync(join(w.repo, "a folder/kept.txt"), join(w.repo, "kept elsewhere.txt"));
    git(w.repo, "add", "--intent-to-add", "kept elsewhere.txt");
    expect((printed(await drops(w.repo)) as { unstaged: string[] }).unstaged).toEqual(["a folder/kept.txt", "kept elsewhere.txt"]);
  });

  it("refuses with one sentence, and prints no JSON, a folder in no worktree, a worktree with no merge under way, a path still in conflict, a merge of two commits, sides that share no commit or two, a word or an option after its name, and a failed git command of the reading or of the listing of the paths not staged, naming git's first line (A6)", async () => {
    const w = await dropping.copy(cleanups);
    const outside = realpathSync(mkdtempSync(join(tmpdir(), "owlery-no-repository-")));
    cleanups.push(() => removeFolder(outside));
    expect(await drops(outside)).toEqual(refusal(`${outside} is in no worktree of a repository, and \`drops\` reads the merge under way in a worktree.`));
    expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: no merge is under way in this worktree."));
    expect(await drops(w.repo, ["now"])).toEqual({ code: 1, out: "", err: `\`drops\` takes no word after its name.\n${USAGE}` });
    expect(await drops(w.repo, ["--base", "main"])).toEqual({ code: 1, out: "", err: `The subcommand takes no option --base.\n${USAGE}` });
    startMerge(w.repo, "base");
    expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: the merge under way still holds a path in conflict: `cases.txt`."));
    git(w.repo, "merge", "--abort");
    startMerge(w.repo, "side", "side2");
    expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: the merge under way merges 2 commits, and the reading reads a merge of one commit."));
    git(w.repo, "merge", "--abort");
    startMerge(w.repo, "apart");
    expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: the two sides share no commit."));
    git(w.repo, "merge", "--abort");
    git(w.repo, "checkout", "--quiet", "cross-a");
    startMerge(w.repo, "cross-b");
    expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: the two sides share 2 commits, and the reading reads a merge whose sides share one."));
    git(w.repo, "merge", "--abort");
    git(w.repo, "checkout", "--quiet", "work");
    startMerge(w.repo, "side");
    const bin = join(w.base, "failing-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    // Fails each command whose arguments hold the word `OWLERY_FAIL_ON` names.
    standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "$OWLERY_FAIL_ON" ] && { echo "fatal: $OWLERY_FAIL_ON failed." >&2; echo "a second line" >&2; exit 128; }; done`, `exec '${real}' "$@"`].join("\n"));
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? ""}`;
    try {
      process.env.OWLERY_FAIL_ON = "merge-tree";
      expect(await drops(w.repo)).toEqual(refusal("`drops` reads nothing: fatal: merge-tree failed."));
      process.env.OWLERY_FAIL_ON = "--no-optional-locks";
      expect(await drops(w.repo)).toEqual(refusal("`drops` cannot list the paths whose file differs from what is staged: fatal: --no-optional-locks failed."));
    } finally {
      delete process.env.OWLERY_FAIL_ON;
      if (path === undefined) delete process.env.PATH;
      else process.env.PATH = path;
    }
  });
});
