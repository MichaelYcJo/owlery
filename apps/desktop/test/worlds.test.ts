// layer: process
// A world built once in a file and the copies its cases take (`test/worlds.ts`).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { git, temporaryRepository } from "./repositories";
import { BODY, standIn } from "./stand-ins";
import { pause } from "./waits";
import { readWorld, world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/**
 * A repository with a worktree on a branch of its own, a bare remote that
 * branch was pushed to, a run folder's file, a script and a stand-in that
 * name the folder, and a link to the worktree, all under one temporary
 * folder. Nothing runs the script, and the stand-in is run by a case.
 */
function built() {
  const made = temporaryRepository();
  const worktree = join(made.root, "feature");
  git(made.repo, "worktree", "add", "--quiet", "-b", "feature", worktree);
  writeFileSync(join(worktree, "feature.txt"), "A greeting\n");
  git(worktree, "add", "feature.txt");
  git(worktree, "commit", "--quiet", "-m", "feat: greet");
  const remote = join(made.base, "origin.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(worktree, "push", "--quiet", "origin", "feature");
  const run = join(made.base, "run");
  mkdirSync(run);
  writeFileSync(join(run, "work-items.json"), JSON.stringify([{ id: 1, repo: made.repo, worktree }]));
  // A folder the user alone reads, as the daemon makes the one of a broad gate's output.
  mkdirSync(join(run, "own"), { mode: 0o700 });
  writeFileSync(join(run, "own", "kept.txt"), "kept\n", { mode: 0o600 });
  writeFileSync(join(made.base, "names-the-world"), `#!/bin/sh\necho '${made.base}'\n`, { mode: 0o755 });
  standIn(join(made.base, "says-the-world"), `echo "$0 in '${made.base}'"`);
  symlinkSync(worktree, join(made.base, "linked"));
  return { base: made.base, repo: made.repo, worktree, remote, run, ids: [1] };
}

let original: ReturnType<typeof built> | undefined;
const shared = world(() => (original = built()));
const theBuild = (): ReturnType<typeof built> => {
  if (original === undefined) throw new Error("the world was not built");
  return original;
};

const STARTERS = ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"] as const;

/** Runs `take` with each starter of `node:child_process` noting its call and throwing, and gives what it gave with the starters it called. */
async function withNoProcess<T>(take: () => Promise<T>): Promise<{ value: T; started: string[] }> {
  const childProcess = createRequire(import.meta.url)("node:child_process") as Record<string, unknown>;
  const kept = STARTERS.map((name) => [name, childProcess[name]] as const);
  const started: string[] = [];
  for (const name of STARTERS) {
    childProcess[name] = () => {
      started.push(name);
      throw new Error(`a copy started a process with ${name}`);
    };
  }
  syncBuiltinESMExports();
  try {
    return { value: await take(), started };
  } finally {
    for (const [name, starter] of kept) childProcess[name] = starter;
    syncBuiltinESMExports();
  }
}

/** Each line a git command prints, with the built world's folder written as the copy's. */
const moved = (text: string, from: string, to: string): string => text.split(from).join(to);

describe("a world", () => {
  it("builds once before the file's cases, and a case's copy holds the same commits, worktree and remote in a folder of its own beside the build, which git reads clean, names that folder wherever the build named its own, and starts no process", async () => {
    const build = theBuild();
    const { value: copy, started } = await withNoProcess(() => shared.copy(cleanups));
    expect(started).toEqual([]);
    expect(copy.base).not.toBe(build.base);
    expect(dirname(copy.base)).toBe(dirname(build.base));
    expect(copy).toEqual({ base: copy.base, repo: join(copy.base, "project"), worktree: join(copy.base, "worktrees", "feature"), remote: join(copy.base, "origin.git"), run: join(copy.base, "run"), ids: [1] });
    expect(git(copy.worktree, "log", "--format=%H %s")).toBe(git(build.worktree, "log", "--format=%H %s"));
    expect(git(copy.repo, "worktree", "list", "--porcelain")).toBe(moved(git(build.repo, "worktree", "list", "--porcelain"), build.base, copy.base));
    expect(git(copy.worktree, "rev-parse", "--git-common-dir").trim()).toBe(join(copy.repo, ".git"));
    expect(git(copy.repo, "remote", "get-url", "origin").trim()).toBe(copy.remote);
    expect(git(copy.remote, "rev-parse", "feature")).toBe(git(build.worktree, "rev-parse", "HEAD"));
    expect([git(copy.repo, "status", "--porcelain"), git(copy.worktree, "status", "--porcelain")]).toEqual(["", ""]);
    expect(JSON.parse(readFileSync(join(copy.run, "work-items.json"), "utf8"))).toEqual([{ id: 1, repo: copy.repo, worktree: copy.worktree }]);
    expect([readFileSync(join(copy.base, "names-the-world"), "utf8"), statSync(join(copy.base, "names-the-world")).mode & 0o777]).toEqual([`#!/bin/sh\necho '${copy.base}'\n`, 0o755]);
    expect(readlinkSync(join(copy.base, "linked"))).toBe(copy.worktree);
    expect([statSync(join(copy.run, "own")).mode & 0o777, statSync(join(copy.run, "own", "kept.txt")).mode & 0o777]).toEqual([0o700, 0o600]);
  });

  it("makes a stand-in of the build, a hard link to the run's wrapper, a hard link to the same wrapper in a copy, with the copy's folder in its text, and starts no process for it", async () => {
    const build = theBuild();
    const { value: copy, started } = await withNoProcess(() => shared.copy(cleanups));
    expect(started).toEqual([]);
    const said = join(copy.base, "says-the-world");
    const wrapper = statSync(process.env.OWLERY_TEST_STAND_IN ?? "");
    expect([statSync(said).ino, statSync(said).dev]).toEqual([wrapper.ino, wrapper.dev]);
    expect(readFileSync(`${said}${BODY}`, "utf8")).toBe(`echo "$0 in '${copy.base}'"\n`);
    expect(spawnSync(said, [], { encoding: "utf8" }).stdout).toBe(`${said} in '${copy.base}'\n`);
    expect(readFileSync(`${join(build.base, "says-the-world")}${BODY}`, "utf8")).toBe(`echo "$0 in '${build.base}'"\n`);
  });

  it("gives each case a copy that shares nothing: a commit and a push in one copy leave the build and another copy as they were", async () => {
    const build = theBuild();
    const [one, other] = [await shared.copy(cleanups), await shared.copy(cleanups)];
    const before = git(build.worktree, "rev-parse", "HEAD");
    writeFileSync(join(one.worktree, "feature.txt"), "Another greeting\n");
    git(one.worktree, "commit", "--quiet", "-am", "feat: greet again");
    git(one.worktree, "push", "--quiet", "origin", "feature");
    for (const kept of [build, other]) {
      expect([git(kept.worktree, "rev-parse", "HEAD"), git(kept.remote, "rev-parse", "feature"), git(kept.worktree, "status", "--porcelain")]).toEqual([before, before, ""]);
    }
    expect(git(one.remote, "rev-parse", "feature")).not.toBe(before);
  });

  it("removes a copy at its case's cleanup, and keeps the build for the next case", async () => {
    const copy = await shared.copy(cleanups);
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    expect([existsSync(copy.base), existsSync(theBuild().base)]).toEqual([false, true]);
  });

  let inner: ReturnType<typeof built> | undefined;
  describe("built in a group", () => {
    const grouped = world(() => (inner = built()));
    it("is built before the group's cases", async () => {
      expect(existsSync((await grouped.copy(cleanups)).base)).toBe(true);
      expect(existsSync(inner?.base ?? "")).toBe(true);
    });
  });

  it("is removed once the cases of the group that built it have run", () => {
    expect([inner !== undefined, existsSync(inner?.base ?? "")]).toEqual([true, false]);
  });

  describe("built for longer than the limit of a hook that names none", () => {
    // The world's hook names a limit of its own, so the build outlasts this one, short so the case is (#1815).
    const HOOK_MS = 1_000;
    vi.setConfig({ hookTimeout: HOOK_MS });
    const slow = world(async () => {
      // A wait that measures time on purpose: a hook under the limit above is cut within it.
      await pause(HOOK_MS + 200, "a build longer than the limit of a hook that names none");
      return { base: mkdtempSync(join(tmpdir(), "slow-world-")) };
    });
    vi.resetConfig();
    it("is copied by the group's cases", async () => {
      expect(existsSync((await slow.copy(cleanups)).base)).toBe(true);
    });
  });

  it("refuses a world whose git keeps the world's folder in a commit, since a copy cannot rewrite what git stores compressed", () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    writeFileSync(join(made.repo, "where.txt"), `${made.base}\n`);
    git(made.repo, "add", "where.txt");
    git(made.repo, "commit", "--quiet", "-m", "name the folder");
    expect(() => readWorld({ base: made.base })).toThrow(new RegExp(`^A world's git keeps the name of its folder, ${basename(made.base)}, in an object of project/\\.git/objects/[0-9a-f]{2}/[0-9a-f]{38}, and a copy cannot rewrite what git stores compressed, so a world keeps its paths out of what it commits\\.$`, "u"));
  });

  it("refuses a world whose value holds a function, since the copy of a function would still name the build's folder", () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    expect(() => readWorld({ base: made.base, remove: made.remove })).toThrow(/^A world's value holds a function at remove, and a copy gives the value with each string that names the build's folder rewritten, which a function's own text is not\.$/u);
  });
});
