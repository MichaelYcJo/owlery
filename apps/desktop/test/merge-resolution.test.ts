// layer: process
// The reading of what a merge commit's resolution changed
// (`src/daemon/merge-resolution.ts`): the paths where a merge differs from
// git's own merge of its two parents, why a merge of another count of
// parents or one git cannot remerge is not read, and that the reading holds
// no person's git configuration and no attributes file of theirs. Each case runs git in a temporary
// repository.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { mergeResolution, parentCountSays } from "../src/daemon/merge-resolution";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Nine lines, the first and the last as given: git merges a change of the first line and a change of the last as two hunks. */
const nine = (first: string, last: string): string => `${[first, "two", "three", "four", "five", "six", "seven", "eight", last].join("\n")}\n`;

/**
 * A repository whose `main` holds `shared.txt` of nine lines, with a branch
 * `work` that changed its first line and `main` that then changed its last,
 * as `last` gives it, or its first line where `last` is `conflict`, and a
 * merge of `main` into `work` made with what `resolve` writes before the
 * merge commit is made. Gives the repository and the merge.
 */
function mergedRepository(last: string, resolve?: (repo: string) => void): { repo: string; merge: string } {
  const { repo } = repository();
  writeFileSync(join(repo, "shared.txt"), nine("one", "nine"));
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "a shared file");
  git(repo, "checkout", "--quiet", "-b", "work");
  writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine"));
  writeFileSync(join(repo, "own.txt"), "own\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the branch's line");
  git(repo, "checkout", "--quiet", "main");
  writeFileSync(join(repo, "shared.txt"), nine(last === "conflict" ? "one, on the base" : "one", last === "conflict" ? "nine" : last));
  git(repo, "commit", "--quiet", "-am", "the base's line");
  git(repo, "checkout", "--quiet", "work");
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", "main"], { cwd: repo, encoding: "utf8", stdio: "pipe" });
  } catch {
    // A conflict leaves the merge for `resolve` to finish.
  }
  resolve?.(repo);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
  return { repo, merge: commitOf(repo, "HEAD") };
}

describe("what a merge's resolution changed", () => {
  it("is no path for a merge git made, a file both sides changed in two hunks among it, and each path a person resolved by hand or changed in the merge commit, in git's order", async () => {
    const clean = mergedRepository("nine, on the base");
    expect(git(clean.repo, "show", "HEAD:shared.txt")).toBe(nine("one, on the branch", "nine, on the base"));
    expect(await mergeResolution(clean.repo, clean.merge)).toEqual({ paths: [], why: null });
    const resolved = mergedRepository("conflict", (repo) => writeFileSync(join(repo, "shared.txt"), nine("one, on both", "nine")));
    expect(await mergeResolution(resolved.repo, resolved.merge)).toEqual({ paths: ["shared.txt"], why: null });
    const edited = mergedRepository("nine, on the base", (repo) => {
      writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n");
      mkdirSync(join(repo, "a folder"));
      writeFileSync(join(repo, "a folder", "new file.txt"), "added in the merge\n");
    });
    expect(await mergeResolution(edited.repo, edited.merge)).toEqual({ paths: ["a folder/new file.txt", "own.txt"], why: null });
  });

  it("is not read, with why, for a commit of other than two parents, read from git's listing of its parents, and for a name git cannot read", async () => {
    const { repo, merge } = mergedRepository("nine, on the base");
    const octopus = git(repo, "commit-tree", `${merge}^{tree}`, "-p", `${merge}^1`, "-p", `${merge}^2`, "-p", "main~1", "-m", "a merge of three parents").trim();
    expect(await mergeResolution(repo, octopus)).toEqual({ paths: [], why: parentCountSays(3) });
    expect(parentCountSays(3)).toBe("it has 3 parents, and git reads the resolution of a merge of two parents alone");
    expect(await mergeResolution(repo, `${merge}^1`)).toEqual({ paths: [], why: "it has 1 parent, and git reads the resolution of a merge of two parents alone" });
    const read = await mergeResolution(repo, "d".repeat(40));
    expect(read.paths).toEqual([]);
    expect(read.why).toMatch(/^fatal: /u);
  });

  it("is not read where git cannot remerge, as a git older than 2.36 cannot, and gives git's first line", async () => {
    const { repo, merge } = mergedRepository("nine, on the base");
    const bin = join(repo, "..", "older-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "--remerge-diff" ] && { echo "fatal: unrecognized argument: --remerge-diff" >&2; echo "usage: git show" >&2; exit 128; }; done`, `exec '${real}' "$@"`].join("\n"));
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? ""}`;
    try {
      expect(await mergeResolution(repo, merge)).toEqual({ paths: [], why: "fatal: unrecognized argument: --remerge-diff" });
    } finally {
      if (path === undefined) delete process.env.PATH;
      else process.env.PATH = path;
    }
  });

  it("reads git's own merge with no global and no system configuration, so a merge driver only a person's global configuration defines changes nothing of the reading, and names the path it resolved (S9)", async () => {
    const { repo } = repository();
    const config = join(repo, "..", "global-config");
    // A driver that keeps the branch's side whole, which `.gitattributes` names and only this file defines.
    writeFileSync(config, ['[merge "ours-whole"]', "\tname = keep the branch's side", "\tdriver = true", ""].join("\n"));
    writeFileSync(join(repo, ".gitattributes"), "shared.txt merge=ours-whole\n");
    writeFileSync(join(repo, "shared.txt"), nine("one", "nine"));
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "a shared file and its driver");
    git(repo, "checkout", "--quiet", "-b", "work");
    writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine"));
    git(repo, "commit", "--quiet", "-am", "the branch's line");
    git(repo, "checkout", "--quiet", "main");
    writeFileSync(join(repo, "shared.txt"), nine("one", "nine, on the base"));
    git(repo, "commit", "--quiet", "-am", "the base's line");
    git(repo, "checkout", "--quiet", "work");
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-edit", "main"], { cwd: repo, encoding: "utf8", stdio: "pipe", env: { ...process.env, GIT_CONFIG_GLOBAL: config } });
    // The driver kept the branch's side, where git's own merge holds both hunks.
    expect(git(repo, "show", "HEAD:shared.txt")).toBe(nine("one, on the branch", "nine"));
    expect(await withEnvironment({ GIT_CONFIG_GLOBAL: config }, () => mergeResolution(repo, commitOf(repo, "HEAD")))).toEqual({ paths: ["shared.txt"], why: null });
  });

  it("names the path of a conflict that a person's own attributes file had git end by itself", async () => {
    const home = mkdtempSync(join(tmpdir(), "owlery-home-"));
    cleanups.push(() => removeFolder(home));
    mkdirSync(join(home, ".config", "git"), { recursive: true });
    writeFileSync(join(home, ".config", "git", "attributes"), "shared.txt merge=union\n");
    await withEnvironment({ HOME: home, XDG_CONFIG_HOME: undefined }, async () => {
      const { repo, merge } = mergedRepository("conflict");
      // Git's union holds both sides' lines and marks no conflict.
      expect(git(repo, "show", `${merge}:shared.txt`)).toBe(nine("one, on the branch\none, on the base", "nine"));
      expect(await mergeResolution(repo, merge)).toEqual({ paths: ["shared.txt"], why: null });
    });
  });
});
