// layer: process
// That git's replacements and grafts stand in the place of nothing Owlery or a
// role's session reads (`src/daemon/as-made.ts`, #2086). The repository of each
// case holds a branch of three commits, whose tip a stage has git show as
// another: by a replacement, whose inspection says something else, or by a
// graft, which takes the commit between out of its history. A git by itself
// shows that one, so each read below could. What the launch of a role gives
// its session is `claude-role-launch.test.ts`'s.
//
// The last cases hold that such a git takes nothing away. They join an old
// history by a graft alone, all of it older than git keeps what no branch holds,
// in a repository whose next act has git clean.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AS_MADE, asMade, NOT_REPLACED } from "../src/daemon/as-made";
import { fileAt } from "../src/daemon/commit-reads";
import { apartFrom, type GitStart, gitStart, gitStartSync, ownPlace, startWithoutHooks } from "../src/daemon/git-hooks";
import { bytesOf, filesUnderThreads } from "../src/daemon/record-at-commit";
import { git as gitText } from "../src/daemon/worktree-git";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const RECORD = "agentory/threads/1-item/inspection.md";
const LIMIT = { limitMs: 60_000 };
/** The branch as it was made: the newest first. */
const MADE = ["tip", "between", "first"];

/** A linked worktree on a branch of three commits, whose tip holds an inspection that withheld. */
const built = world(() => {
  const { base, repo } = temporaryRepository();
  const worktree = join(base, "item");
  git(repo, "worktree", "add", "--quiet", "--detach", worktree);
  const commits = (message: string, text: string): string => {
    mkdirSync(dirname(join(worktree, RECORD)), { recursive: true });
    writeFileSync(join(worktree, RECORD), text);
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", message);
    return git(worktree, "rev-parse", "HEAD").trim();
  };
  git(worktree, "checkout", "--quiet", "--orphan", "feat/item");
  const first = commits("first", "none\n");
  commits("between", "none yet\n");
  const tip = commits("tip", "withheld\n");
  return { base, repo, worktree, first, tip };
});
type On = Awaited<ReturnType<typeof built.copy>>;
/** The folders of a repository that its starts stand on. */
type Places = Pick<On, "repo" | "worktree">;

/** What a stage's command did in the git folder, each with the subjects and the record git then shows by itself. */
const SHOWN: [string, (on: On) => void, string[], string][] = [
  ["a replacement", ({ repo, worktree, first, tip }) => {
    const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: "cleared\n" }).trim();
    const trees = (dirname(RECORD).split("/")).reverse().reduce((entry, folder) => `040000 tree ${tree(repo, entry)}\t${folder}`, `100644 blob ${blob}\tinspection.md`);
    git(worktree, "replace", tip, git(repo, "commit-tree", "-p", first, "-m", "shown", tree(repo, trees)).trim());
  }, ["shown", "first"], "cleared\n"],
  ["a graft", ({ repo, first, tip }) => {
    mkdirSync(join(repo, ".git", "info"), { recursive: true });
    writeFileSync(join(repo, ".git", "info", "grafts"), `${tip} ${first}\n`);
  }, ["tip", "first"], "withheld\n"],
];
/** Stores a folder of one entry and gives its name. */
const tree = (repo: string, entry: string): string => execFileSync("git", ["mktree"], { cwd: repo, encoding: "utf8", input: `${entry}\n` }).trim();

/** The subjects of a log and what git wrote to its error output. */
function logged(start: { cwd: string; first: readonly string[]; env: NodeJS.ProcessEnv }, tip: string): { subjects: string[]; said: string } {
  const { stdout, stderr } = spawnSync("git", [...start.first, "log", "--format=%s", tip], { cwd: start.cwd, env: start.env, encoding: "utf8" });
  return { subjects: stdout.trim().split("\n"), said: stderr };
}

/** Each way Owlery gives a git its start, for the worktree and for the main checkout. */
const STARTS: [string, (on: Places) => Promise<GitStart> | GitStart][] = [
  ["a git in the worktree", ({ worktree }) => gitStart(worktree)],
  ["a git in the main checkout", ({ repo }) => gitStart(repo)],
  ["a git of an environment of the caller's own", ({ worktree }) => gitStart(worktree, { ...process.env, GIT_GRAFT_FILE: "" })],
  ["a git that keeps the hooks", ({ worktree }) => gitStart(worktree, undefined, {}, { hooks: "kept" })],
  ["a git that makes a worktree", ({ repo }) => gitStart(repo, undefined, {}, { args: ["worktree", "add"] })],
  ["the git of a gh", ({ worktree }) => gitStart(worktree, undefined, {}, { gh: true })],
  ["a git with no turn of the event loop", ({ worktree }) => gitStartSync(worktree)],
  ["a git without hooks in the worktree", ({ worktree }) => startWithoutHooks(worktree, LIMIT)],
  ["a git without hooks in the main checkout", ({ repo }) => startWithoutHooks(repo, LIMIT)],
  ["a git that starts no file of a worktree", async ({ worktree, repo }) => ({ cwd: repo, first: [], env: await apartFrom(await ownPlace(worktree), process.env) })],
];

describe.each(SHOWN)("where a stage's command wrote %s", (_, writes, subjects, record) => {
  it("a git by itself shows what it gives, and so does the person's, while each start of Owlery's gives git the history as it was made and has it say nothing (S54)", async () => {
    const on = await built.copy(cleanups);
    writes(on);
    for (const [name, startOf] of STARTS) expect(logged(await startOf(on), on.tip), name).toEqual({ subjects: MADE, said: "" });
    expect(logged({ cwd: on.worktree, first: [], env: process.env }, on.tip).subjects).toEqual(subjects);
    expect(git(on.worktree, "show", `${on.tip}:${RECORD}`)).toBe(record);
  });

  it("Owlery's reads of the branch and of its records give what the commit holds, and so does a git with what a role's launch adds (S54)", async () => {
    const on = await built.copy(cleanups);
    writes(on);
    expect((await gitText(on.worktree, ["log", "--format=%s", on.tip])).trim().split("\n")).toEqual(MADE);
    expect(await fileAt(on.worktree, on.tip, RECORD)).toBe("withheld\n");
    const [object = ""] = (await filesUnderThreads(on.repo, on.tip)).values();
    expect((await bytesOf(on.repo, [object])).get(object)?.toString()).toBe("withheld\n");
    expect(logged({ cwd: on.worktree, first: [], env: { ...process.env, ...AS_MADE } }, on.tip)).toEqual({ subjects: MADE, said: "" });
  });
});

it("a git whose configuration cannot be read, and that starts all the same, is given the same (S54)", async () => {
  const { worktree, repo } = await built.copy(cleanups);
  writeFileSync(join(repo, ".git", "config"), "[broken\n");
  expect((await startWithoutHooks(worktree, LIMIT)).env).toMatchObject(AS_MADE);
});

/** A repository whose history a graft alone joins to an older one of two commits, each object older than git keeps one that nothing holds, and where git cleans at the next act, before that act's command ends. */
const joined = world(() => {
  const { base, repo } = temporaryRepository();
  const worktree = join(base, "item");
  git(repo, "checkout", "--quiet", "--orphan", "old");
  for (const message of ["oldest", "older"]) git(repo, "commit", "--quiet", "--allow-empty", "-m", message);
  const older = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "repack", "--quiet", "-d");
  git(repo, "checkout", "--quiet", "--orphan", "feat/new");
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "newest");
  git(repo, "repack", "--quiet", "-d");
  writeFileSync(join(repo, ".git", "info", "grafts"), `${git(repo, "rev-parse", "HEAD").trim()} ${older}\n`);
  git(repo, "branch", "--quiet", "-D", "old");
  git(repo, "reflog", "expire", "--expire=now", "--all");
  git(repo, "worktree", "add", "--quiet", "-b", "feat/item", worktree);
  for (const [key, value] of [["maintenance.auto", "true"], ["maintenance.strategy", "gc"], ["gc.auto", "1"], ["gc.autoPackLimit", "1"], ["gc.autoDetach", "false"], ["maintenance.autoDetach", "false"]]) git(repo, "config", key as string, value as string);
  return { base, repo, worktree };
});

describe("a history that a graft alone joins", () => {
  const JOINED = ["newest", "older", "oldest"];
  const COMMIT = ["commit", "--quiet", "--allow-empty", "-m", "work"];
  /** What the person's own git shows of the history once `args` ran with what `startOf` gives, newest first. */
  const after = async (startOf: (on: Places) => Promise<GitStart> | GitStart, args: readonly string[], env: Record<string, string> = {}, lays: (on: Places & { base: string }) => void = () => undefined): Promise<string[]> => {
    const on = await joined.copy(cleanups);
    lays(on);
    if (env.GIT_GRAFT_FILE !== undefined) renameSync(join(on.repo, ".git", "info", "grafts"), join(on.repo, env.GIT_GRAFT_FILE));
    const packs = resolve(on.repo, git(on.repo, "rev-parse", "--git-path", "objects/pack").trim());
    const old = new Date(Date.now() - 60 * 24 * 60 * 60_000);
    for (const name of readdirSync(packs)) utimesSync(join(packs, name), old, old);
    const start = await startOf(on);
    const { status, stderr } = spawnSync("git", [...start.first, ...args], { cwd: start.cwd, env: start.env, encoding: "utf8" });
    expect(status, stderr).toBe(0);
    return logged({ cwd: on.repo, first: [], env: { ...process.env, ...env } }, "feat/new").subjects.filter((subject) => subject !== "work");
  };

  it("stays whole after a commit by each start of Owlery's, which a git that only reads past the graft takes away (S54)", async () => {
    for (const [name, startOf] of STARTS) expect(await after(startOf, COMMIT), name).toEqual(JOINED);
    expect(await after(({ repo }) => ({ cwd: repo, first: [], env: asMade(process.env) }), COMMIT)).not.toEqual(JOINED);
  });

  it("stays whole after a cleaning that a program of an act types, and after one of everything that a crafter's session types, which reads the graft (S54)", async () => {
    expect(await after(({ repo }) => gitStart(repo), ["gc", "--quiet"])).toEqual(JOINED);
    expect(await after(({ worktree }) => ({ cwd: worktree, first: [], env: { ...process.env, ...NOT_REPLACED } }), ["gc", "--quiet", "--prune=now"])).toEqual(JOINED);
  });

  it("stays whole where the grafts file is one that the environment names, where the configuration names the main checkout, and where it cannot be read (S54)", async () => {
    const apart = ({ base, repo }: { base: string; repo: string }): void => {
      git(repo, "init", "--quiet", "--separate-git-dir", join(base, "apart.git"));
      git(repo, "config", "core.worktree", repo);
    };
    expect(await after(({ worktree }) => gitStart(worktree), COMMIT, {}, apart)).toEqual(JOINED);
    expect(await after(({ repo }) => gitStart(repo, { ...process.env, GIT_GRAFT_FILE: ".git/grafts-of-ours" }), COMMIT, { GIT_GRAFT_FILE: ".git/grafts-of-ours" })).toEqual(JOINED);
    const { worktree, repo } = await joined.copy(cleanups);
    writeFileSync(join(repo, ".git", "config"), "[broken\n");
    expect(Object.values((await startWithoutHooks(worktree, LIMIT)).env)).toEqual(expect.arrayContaining(["maintenance.auto", "gc.auto", "gc.pruneExpire"]));
  });
});
