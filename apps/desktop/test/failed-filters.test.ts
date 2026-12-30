// layer: process
// What Owlery lists of a worktree where a filter of git's configuration failed
// (`src/daemon/failed-filters.ts`, #314): the list, each file in it as it
// stands on disk, with git's words, while each act that stores a file still
// fails at the filter. Each case runs git in a copy of one repository whose
// filter is a script that fails in the main checkout and that a stage wrote
// anew in the worktree, so a run of the stage's shows. That a filter starts in
// the main checkout is `git-programs.test.ts`'s.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { uncommittedPaths } from "../src/daemon/commit-reads";
import { sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { pastFailedFilters } from "../src/daemon/failed-filters";
import { readFolder } from "../src/daemon/file-reads";
import { changeIndex } from "../src/daemon/index-acts";
import { readLoss } from "../src/daemon/worktree-loss";
import { git, temporaryRepository } from "./repositories";
import { put } from "./submodule-worktrees";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const BRANCH = "feat/item";
const DRIVER = "f.x";
const FAILED = `clean filter '${DRIVER}' failed`;

/** A repository with a filtered `a.md` and a plain `b.txt`, and a linked worktree that changed both. */
const built = world(() => {
  const { base, repo } = temporaryRepository();
  put(repo, ".gitattributes", `*.md filter=${DRIVER}\n`);
  put(repo, "a.md", "one\ntwo\n");
  put(repo, "b.txt", "one\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the files");
  const worktree = join(base, "item");
  git(repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  for (const [folder, text] of [[repo, "echo main >> \"$OWLERY_CASE_MARKS\"\nexit 3\n"], [worktree, "echo stage >> \"$OWLERY_CASE_MARKS\"\ncat\n"]] as const) put(folder, "clean", text);
  put(worktree, "a.md", "one\nthree\n");
  put(worktree, "b.txt", "two\n");
  return { base, repo, worktree };
});

/** A copy of the world whose configuration names the filter, and which of its scripts ran since the last ask. */
async function item(settings: Record<string, string> = {}) {
  const on = await built.copy(cleanups);
  for (const [key, value] of Object.entries({ [`filter.${DRIVER}.clean`]: "sh ./clean", ...settings })) git(on.repo, "config", key, value);
  const marks = join(on.base, "marks.txt");
  process.env.OWLERY_CASE_MARKS = marks;
  cleanups.push(() => void delete process.env.OWLERY_CASE_MARKS);
  const ran = (): string[] => {
    const lines = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(lines)];
  };
  return { ...on, ran, place: { worktree: on.worktree, branch: BRANCH, baseCommit: git(on.repo, "rev-parse", "main").trim(), baseBranch: "main" } };
}

const UNSTAGED = { kind: "unstaged" } as const;

describe("a list where a filter failed", () => {
  it("names every changed file, says git's words, and runs nothing of the tree", async () => {
    const on = await item();
    git(on.worktree, "hash-object", "--path", "a.md", "a.md");
    expect(on.ran()).toEqual(["stage"]);
    const { files, failed } = await sourceFiles(on.place, UNSTAGED);
    expect([files.map(({ path, added, removed }) => [path, added, removed]), failed]).toEqual([[["a.md", 1, 1], ["b.txt", 1, 1], ["clean", 2, 0]], expect.stringContaining(FAILED)]);
    expect((await uncommittedPaths(on.worktree)).sort()).toEqual(["a.md", "b.txt", "clean"]);
    expect(await readLoss(on.repo, BRANCH, on.worktree)).toMatchObject({ uncommitted: ["a.md", "b.txt"], untracked: ["clean"] });
    expect((await readFolder(on.place, "")).entries.filter(({ change }) => change !== null).map(({ name }) => name)).toEqual(["a.md", "b.txt", "clean"]);
    expect(on.ran()).toEqual(["main"]);
  });

  it("shows a file of it as it stands on disk to a read that only shows it, and to no other", async () => {
    const on = await item();
    expect(JSON.stringify(await sourceFile(on.place, UNSTAGED, "a.md", { shows: true }))).toContain("three");
    await expect(sourceFile(on.place, UNSTAGED, "a.md")).rejects.toThrow(FAILED);
  });

  it("stages nothing the filter failed at, whole or by a hunk, and every other file as before", async () => {
    const on = await item();
    const before = git(on.worktree, "ls-files", "--stage");
    const shown = await sourceFile(on.place, UNSTAGED, "a.md", { shows: true });
    const hunk = shown.kind === "text" ? (shown.hunks[0] ?? null) : null;
    expect(hunk).not.toBeNull();
    for (const each of [null, hunk]) await expect(changeIndex(on.worktree, "stage", "a.md", each)).rejects.toThrow(FAILED);
    expect(git(on.worktree, "ls-files", "--stage")).toBe(before);
    await changeIndex(on.worktree, "stage", "b.txt", null);
    expect(git(on.worktree, "cat-file", "blob", ":b.txt")).toBe("two\n");
    expect(on.ran()).toEqual(["main"]);
  });

  it.each<[string, Record<string, string>, Record<string, string>]>([
    ["the repository's configuration", { [`filter.${DRIVER}.required`]: "true" }, {}],
    ["the environment the daemon was started with", {}, { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: `filter.${DRIVER}.required`, GIT_CONFIG_VALUE_0: "true" }],
  ])("fails with git's words where %s marks the filter required", async (_, settings, environment) => {
    const on = await item(settings);
    Object.assign(process.env, environment);
    cleanups.push(() => Object.keys(environment).forEach((name) => void Reflect.deleteProperty(process.env, name)));
    await expect(sourceFiles(on.place, UNSTAGED)).rejects.toThrow(FAILED);
  });
});

describe("the second read", () => {
  /** What a read that fails as each of `fails` says was given at each of its calls, and what came of it. */
  async function reads(folder: string, ...fails: { code: number | null; said: string }[]) {
    const calls: string[][] = [];
    const ended = await pastFailedFilters(folder, async (options) => {
      calls.push(options);
      const fail = fails[calls.length - 1];
      if (fail !== undefined) throw new Error(fail.said, { cause: Object.assign(new Error("git failed"), { code: fail.code }) });
      return "read";
    }).catch((error: unknown) => (error as Error).message);
    return { calls, ended };
  }
  const passes = ["-c", `filter.${DRIVER}.required=false`];
  const filter = { code: 128, said: `fatal: a.md: ${FAILED}` };

  it("is made once, after a git that failed at such a filter alone, in whatever language it says so", async () => {
    const { worktree } = await item();
    expect(await reads(worktree)).toEqual({ calls: [[]], ended: { value: "read", failed: null } });
    for (const said of [filter.said, `fatal: a.md: clean 필터 '${DRIVER}' 실패`]) expect(await reads(worktree, { code: 128, said })).toEqual({ calls: [[], passes], ended: { value: "read", failed: said } });
    expect(await reads(worktree, { code: 128, said: "fatal: index file corrupt" })).toEqual({ calls: [[]], ended: "fatal: index file corrupt" });
    // A git that was ended at its limit has no exit code, and would run as long again.
    expect(await reads(worktree, { ...filter, code: null })).toEqual({ calls: [[]], ended: filter.said });
  });

  it("gives git's words with the filter's command as the configuration has it", async () => {
    const { worktree } = await item();
    const said = (command: string): string => `${command}: owl: command not found\nerror: external filter '${command}' failed 127\nfatal: a.md: ${FAILED}`;
    expect(await reads(worktree, { code: 128, said: said("cd '/the owl'\\''s/project' || exit 1; owl %f") })).toEqual({ calls: [[], passes], ended: { value: "read", failed: said("owl %f") } });
  });

  it("gives the first one's words where it fails too", async () => {
    const { worktree } = await item();
    expect(await reads(worktree, filter, { code: 128, said: "another" })).toEqual({ calls: [[], passes], ended: filter.said });
  });
});
