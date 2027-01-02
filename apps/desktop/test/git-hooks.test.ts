// layer: process
// Which hooks of a repository the daemon's git runs
// (`src/daemon/git-hooks.ts`, #314): none in a linked worktree, at a
// record's commit, a read, a snapshot, a merge and its take-back, a staging
// from the window and every other start of git there, whichever way the
// repository names its hook; a person's push from the worktree runs them, and so
// does a git in the main checkout, but for the removal of a linked worktree
// and the take-back of a branch; what a git of the main checkout runs, as a
// person is told of it; which reading of the hooks' names stands for a later one; and what the rule
// costs, and says where git cannot read the configuration. Each case runs git in a temporary
// repository, and shows with a git of its own that the hook it plants runs.
// The settle's worktree is `release-settle-worktree.test.ts`'s, and the
// person's commit, save and push are `hand-commit.test.ts`'s,
// `hand-save.test.ts`'s and `hand-push.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { devNull } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commitRunner, endedAtClose, setGitLimit } from "../src/daemon/bounded-git";
import { sourceFiles } from "../src/daemon/diff-reads";
import { earlierReleases } from "../src/daemon/earlier-releases";
import { CONFIG_OF_HOOKS, configurationSources, hookEnvironment, withHooksOf } from "../src/daemon/git-hooks";
import { pushCommit, remoteBranchHead } from "../src/daemon/github";
import { hooksNamed } from "../src/daemon/hook-stands";
import { commitStaged } from "../src/daemon/hand-commit";
import { changeIndex } from "../src/daemon/index-acts";
import { repositoriesIn } from "../src/daemon/planted-gitlinks";
import { filesUnderThreads } from "../src/daemon/record-at-commit";
import { SourceReads } from "../src/daemon/source-reads";
import { commitRecords } from "../src/daemon/stage-commit";
import { mergeBase } from "../src/daemon/take-base";
import { fetchBase } from "../src/daemon/worktree-bases";
import { git as gitText, gitIn } from "../src/daemon/worktree-git";
import { removeWorktree } from "../src/daemon/worktree-loss";
import { repositoryOfSync } from "../src/daemon/worktree-repository";
import { snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { adds, library, SUB } from "./submodule-worktrees";
import { pause, until } from "./waits";
import { givesSetting } from "./with-environment";
import { cleanups, clone, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const BRANCH = "feat/item";
const DIRECTORY = "agentory/threads/1-item";
const RECORD = `${DIRECTORY}/routing.md`;
const TRAILER = "AICD-Routing: 1-item";

/** Writes a file of the folder, its folders made first. */
function write(folder: string, path: string, text: string): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

/** The linked worktree of a repository on a branch of its own, and what the hooks a case plants there noted: each writes its name into one file, which `ran` gives and empties. */
function linked(made: { base: string; repo: string }) {
  const worktree = join(made.base, "item");
  git(made.repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  const marks = join(made.base, "marks.txt");
  const notes = (name: string): string => `echo '${name}' >> '${marks}'`;
  const ran = (): string[] => {
    const names = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(names)].sort();
  };
  /** Plants hooks of the repository's own hooks folder, each noting its name and then doing `body`. */
  const plants = (names: readonly string[], body = ":"): void => {
    for (const name of names) standIn(join(made.repo, ".git", "hooks", name), `${notes(name)}\n${body}`);
  };
  return { ...made, worktree, notes, ran, plants };
}

const item = (name?: string) => linked(repository(name));
type Item = ReturnType<typeof item>;

/** Makes the file's time another than the one the index holds, so the next read of the changes writes the index anew and its hook runs. */
let touched = 0;
const touch = (folder: string, path = "README.md"): void => utimesSync(join(folder, path), 1, (touched += 1));

/** Commits a script of the tree, and has the stage write it anew with the body given, committed nowhere. */
function rewritten(on: Item, path: string, body: string): void {
  mkdirSync(dirname(join(on.worktree, path)), { recursive: true });
  standIn(join(on.worktree, path), ":");
  git(on.worktree, "add", "--all");
  git(on.worktree, "commit", "--quiet", "-m", `add ${path}`);
  standIn(join(on.worktree, path), body);
}

/** Commits a stage's record in the worktree as the daemon's chain does. */
async function commitsRecord(on: Item): Promise<void> {
  write(on.worktree, RECORD, "# Routing\n");
  await commitRecords({ worktree: on.worktree, branch: BRANCH, directory: join(on.worktree, DIRECTORY) }, [join(on.worktree, RECORD)], "chore: declare the routing");
}

/** The newest commit's whole message and the paths it changed. */
const newest = (folder: string): [message: string, paths: string] => [git(folder, "log", "-1", "--format=%B").trim(), git(folder, "show", "--name-only", "--format=", "HEAD").trim()];

describe("the commit of a stage's record in a work item's worktree", () => {
  it.each<[string, (on: Item) => void]>([
    ["a hook of a hooks folder in the tree that the stage wrote anew", (on) => {
      git(on.repo, "config", "core.hooksPath", "hooks");
      rewritten(on, "hooks/pre-commit", on.notes("planted"));
    }],
    ["an untouched hook of the git folder that runs a script of the tree the stage wrote anew", (on) => {
      rewritten(on, "scripts/lint", on.notes("planted"));
      standIn(join(on.repo, ".git/hooks/pre-commit"), "./scripts/lint");
    }],
    ["an untouched hook of the git folder that runs a program below a folder git ignores", (on) => {
      write(on.worktree, ".gitignore", "node_modules\n");
      git(on.worktree, "add", "--all");
      git(on.worktree, "commit", "--quiet", "-m", "ignore");
      mkdirSync(join(on.worktree, "node_modules/.bin"), { recursive: true });
      standIn(join(on.worktree, "node_modules/.bin/lint"), on.notes("planted"));
      standIn(join(on.repo, ".git/hooks/pre-commit"), "./node_modules/.bin/lint");
    }],
    ["a hook the configuration names whose command is a script the stage wrote anew", (on) => {
      rewritten(on, "scripts/lint", on.notes("planted"));
      git(on.repo, "config", "hook.lint.event", "pre-commit");
      git(on.repo, "config", "hook.lint.command", "./scripts/lint");
    }],
  ])("stands, and %s does not run (S1)", async (_, plant) => {
    const on = item();
    plant(on);
    // Another git's commit runs the hook, so the one below could.
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["planted"]);
    await commitsRecord(on);
    expect(newest(on.worktree)).toEqual([`chore: declare the routing\n\n${TRAILER}`, RECORD]);
    expect(on.ran()).toEqual([]);
  });

  it.each([
    ["refuses a commit by its subject", "commit-msg", "exit 1"],
    ["adds a line to a commit's message", "prepare-commit-msg", 'echo "A line of the hook" >> "$1"'],
  ])("stands with the message Owlery wrote where a hook %s (S7)", async (_, name, body) => {
    const on = item();
    on.plants([name], body);
    await commitsRecord(on);
    expect(newest(on.worktree)[0]).toBe(`chore: declare the routing\n\n${TRAILER}`);
    expect(on.ran()).toEqual([]);
  });
});

/** Plants, for the change of the index, a hook of the hooks folder and one the configuration names. */
function plantsIndexHooks(on: Item): string[] {
  on.plants(["post-index-change"]);
  git(on.repo, "config", "hook.named index.event", "post-index-change");
  git(on.repo, "config", "hook.named index.command", `${on.notes("named index")}; true`);
  return ["named index", "post-index-change"];
}

describe("a read and a write of a work item's worktree", () => {
  it.each<[string, (on: Item) => Promise<unknown>]>([
    ["the read of the changes", (on) => sourceFiles({ worktree: on.worktree, branch: BRANCH, baseCommit: null, baseBranch: null }, { kind: "unstaged" })],
    ["a turn's snapshot", (on) => snapshotWorktree(on.worktree, join(on.base, "snapshots"))],
  ])("runs no hook of the change of the index at %s (S2)", async (_, reads) => {
    const on = item();
    const hooks = plantsIndexHooks(on);
    touch(on.worktree);
    git(on.worktree, "status");
    expect(on.ran()).toEqual(hooks);
    write(on.worktree, "new.txt", "new\n");
    touch(on.worktree);
    await reads(on);
    expect(on.ran()).toEqual([]);
  });

  it("stages and unstages a file from the window with no hook run (S5)", async () => {
    const on = item();
    plantsIndexHooks(on);
    write(on.worktree, "README.md", "changed\n");
    await changeIndex(on.worktree, "stage", "README.md", null);
    expect([on.ran(), git(on.worktree, "diff", "--cached", "--name-only").trim()]).toEqual([[], "README.md"]);
    on.ran();
    await changeIndex(on.worktree, "unstage", "README.md", null);
    expect([on.ran(), git(on.worktree, "diff", "--name-only").trim()]).toEqual([[], "README.md"]);
  });

  it("merges the base, and takes back a merge in conflict, with no hook run (S3)", async () => {
    const on = item();
    write(on.worktree, "own.txt", "own\n");
    write(on.worktree, "README.md", "the branch's\n");
    git(on.worktree, "add", "--all");
    git(on.worktree, "commit", "--quiet", "-m", "the work");
    const lands = (path: string, text: string): string => {
      write(on.repo, path, text);
      git(on.repo, "add", "--all");
      git(on.repo, "commit", "--quiet", "-m", `add ${path}`);
      return commitOf(on.repo, "HEAD");
    };
    const [clean, conflicting] = [lands("base.txt", "base\n"), lands("README.md", "the base's\n")];
    on.plants(["pre-merge-commit", "prepare-commit-msg", "commit-msg", "post-merge", "post-commit", "post-checkout", "post-index-change", "reference-transaction"]);
    await mergeBase(on.worktree, BRANCH, { name: "main", commit: clean }, [TRAILER]);
    expect(on.ran()).toEqual([]);
    const merged = commitOf(on.worktree, "HEAD");
    on.ran();
    await expect(mergeBase(on.worktree, BRANCH, { name: "main", commit: conflicting }, [TRAILER], {}, "takes back", join(on.base, "kept"))).rejects.toThrow("Owlery took back its merge of `main` into the branch");
    expect(on.ran()).toEqual([]);
    expect([commitOf(on.worktree, "HEAD"), git(on.worktree, "log", "-1", "--format=%P").trim().split(" ")[1], git(on.worktree, "status", "--porcelain")]).toEqual([merged, clean, ""]);
    // The same merge by another git runs them.
    git(on.worktree, "reset", "--quiet", "--hard", "HEAD^");
    on.ran();
    git(on.worktree, "merge", "--quiet", "--no-ff", "--no-edit", clean);
    expect(on.ran()).toEqual(expect.arrayContaining(["pre-merge-commit", "commit-msg", "post-merge", "post-index-change", "reference-transaction"]));
  });
});

describe("where the repository's hooks run", () => {
  it("runs a hook of the push at a person's push from the worktree, one the configuration names among them (S5)", async () => {
    const made = clone();
    const on = linked(made);
    on.plants(["pre-push"], "cat > /dev/null");
    git(on.repo, "config", "hook.uploads.event", "pre-push");
    git(on.repo, "config", "hook.uploads.command", `${on.notes("uploads")}; true`);
    const head = commitOf(on.worktree, "HEAD");
    await pushCommit({ cwd: on.worktree, env: { ...process.env } as Record<string, string>, limitMs: 60_000 }, "origin", head, "sent");
    expect(commitOf(made.origin, "refs/heads/sent")).toBe(head);
    expect(on.ran()).toEqual(["pre-push", "uploads"]);
  });

  it("runs a hook at a git in the main checkout, and none at the same git in a linked worktree of it or in a repository that stands inside that worktree (S6)", async () => {
    const on = item();
    const inside = join(on.worktree, "inside");
    git(on.worktree, "init", "--quiet", inside);
    const commits = (folder: string) => gitText(folder, ["commit", "--quiet", "--allow-empty", "-m", "one"]);
    on.plants(["pre-commit"]);
    standIn(join(inside, ".git/hooks/pre-commit"), on.notes("inside"));
    await commits(on.repo);
    expect(on.ran()).toEqual(["pre-commit"]);
    await commits(on.worktree);
    await commits(inside);
    expect(on.ran()).toEqual([]);
    git(inside, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["inside"]);
  });

  it("removes a worktree with no force and no hook run, though git writes the worktree's index there: neither a hook of a folder git ignores nor one the configuration names", async () => {
    const on = item();
    const other = join(on.base, "other");
    git(on.repo, "worktree", "add", "--quiet", "--detach", other);
    git(on.repo, "config", "core.hooksPath", ".hooks");
    git(on.repo, "config", "hook.named.event", "post-index-change");
    git(on.repo, "config", "hook.named.command", "./.hooks/named");
    writeFileSync(join(on.repo, ".git", "info", "exclude"), ".hooks/\n");
    for (const worktree of [on.worktree, other]) {
      mkdirSync(join(worktree, ".hooks"));
      for (const name of ["post-index-change", "named"]) standIn(join(worktree, ".hooks", name), on.notes(name));
      touch(worktree);
    }
    on.ran();
    // The removal by another git runs both.
    git(on.repo, "worktree", "remove", other);
    expect(on.ran()).toEqual(["named", "post-index-change"]);
    await removeWorktree(on.repo, on.worktree, false);
    expect([on.ran(), existsSync(on.worktree)]).toEqual([[], false]);
  });

  it("starts every git in a linked worktree with the hooks off, but for the git of an act that keeps them, and with no program that watches the files, whichever of the daemon's modules starts it (Scope items 1 and 8)", async () => {
    const made = clone();
    const on = linked(made);
    write(on.worktree, RECORD, "# Routing\n");
    git(on.worktree, "add", "--all");
    git(on.worktree, "commit", "--quiet", "-m", "records");
    const starts: Record<string, () => unknown> = {
      "bounded-git.ts": () => gitText(on.worktree, ["status", "--porcelain"]),
      "github.ts": () => remoteBranchHead({ cwd: on.worktree, env: { ...process.env } as Record<string, string>, limitMs: 60_000 }, "origin", "main"),
      "worktree-snapshot.ts": () => snapshotWorktree(on.worktree, join(on.base, "snapshots")),
      "worktree-bases.ts": () => fetchBase(on.worktree, "origin/main"),
      "source-reads.ts": () => new SourceReads().checkoutTree(on.worktree, "HEAD"),
      "record-at-commit.ts": () => filesUnderThreads(on.worktree, "HEAD", new AbortController().signal),
      "worktree-repository.ts": () => repositoryOfSync(on.worktree),
    };
    const keeps: typeof starts = {
      "hand-commit.ts": () => commitStaged(on.worktree, "from the window"),
      "commit-sending.ts": async () => pushCommit({ cwd: on.worktree, env: { ...process.env } as Record<string, string>, limitMs: 60_000 }, "origin", "HEAD", "sent"),
    };
    write(on.worktree, "staged.md", "staged\n");
    git(on.worktree, "add", "staged.md");
    git(on.repo, "config", "core.fsmonitor", "./scripts/watch");
    const bin = join(on.base, "bin");
    const log = join(on.base, "starts.txt");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    // The rule's own read of the configuration runs with the hooks as they stand, and starts none.
    standIn(join(bin, "git"), `export PATH='${path}'\ncase "$*" in '${CONFIG_OF_HOOKS.join(" ")}') ;; *) echo "hooks $([ "$(git config core.hooksPath)" = /dev/null ] && echo off || echo on), watch $(git config core.fsmonitor)" >> '${log}' ;; esac\nexec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    const seen: Record<string, string[]> = {};
    for (const [module, start] of Object.entries({ ...starts, ...keeps })) {
      rmSync(log, { force: true });
      await start();
      if (!existsSync(log)) throw new Error(`${module} started no git`);
      seen[module] = [...new Set(readFileSync(log, "utf8").trim().split("\n"))];
    }
    const kept = Object.keys(keeps).map((module) => [module, seen[module]?.filter((git) => git !== "hooks off, watch false")]);
    expect(Object.fromEntries(kept)).toEqual({ "hand-commit.ts": ["hooks on, watch false"], "commit-sending.ts": ["hooks on, watch false"] });
    expect(Object.fromEntries(Object.keys(starts).map((module) => [module, seen[module]]))).toEqual(Object.fromEntries(Object.keys(starts).map((module) => [module, ["hooks off, watch false"]])));
  });
});

describe("the hooks a git of the main checkout runs, as a person is told of them", () => {
  const asks = (on: Item, env: Record<string, string> = {}) => hooksNamed({ cwd: on.repo, env: { ...(process.env as Record<string, string>), ...env }, limitMs: 60_000 }, ["post-index-change", "post-checkout"]);

  it("are each hook by its file's path or by the setting that names its command, once and in git's order, and none that is turned off, that may not run or that belongs to another act", async () => {
    const on = item();
    const hooks = join(git(on.repo, "rev-parse", "--absolute-git-dir").trim(), "hooks");
    expect(await asks(on)).toEqual([]);
    on.plants(["post-checkout", "pre-commit"]);
    writeFileSync(join(hooks, "post-index-change"), "#!/bin/sh\n", { mode: 0o644 });
    for (const event of ["post-index-change", "post-checkout"]) git(on.repo, "config", "--add", "hook.lint.event", event);
    git(on.repo, "config", "hook.lint.command", "lint --all");
    git(on.repo, "config", "hook.off.event", "post-checkout");
    git(on.repo, "config", "hook.off.command", "off");
    git(on.repo, "config", "hook.off.enabled", "false");
    expect(await asks(on)).toEqual(["hook.lint.command = lint --all", join(hooks, "post-checkout")]);
    // A git before 2.54 lists none, and runs the file alone.
    const old = join(on.base, "old", "git");
    mkdirSync(dirname(old));
    standIn(old, `[ "$1" != hook ] || exit 129\nexec /usr/bin/git "$@"`);
    expect(await asks(on, { PATH: `${dirname(old)}:/usr/bin:/bin` })).toEqual([join(hooks, "post-checkout")]);
  });

  it("are said to be unread where git cannot take the configuration that names them", async () => {
    const on = item();
    git(on.repo, "config", "hook.lint.event", "post-checkout");
    await expect(asks(on)).rejects.toThrow(/^Owlery could not read which hooks git runs: fatal: 'hook\.lint\.command' must be configured/u);
  });

  it.each<[value: string, folder: (repo: string, home: string) => string]>([
    ["hooks", (repo) => join(repo, "hooks")],
    ["./../shared", (repo) => join(dirname(repo), "shared")],
    ["~/hooks", (_, home) => join(home, "hooks")],
    ["%(prefix)/hooks", (repo) => git(repo, "config", "--type=path", "core.hooksPath").trim()],
    ["/elsewhere/hooks", () => "/elsewhere/hooks"],
    [":(optional)none", (repo) => join(repo, ".git", "hooks")],
    ["", () => "/"],
  ])("come from the folder git itself finds for the path that the configuration names, which the scripts of a making are given whole: %j", async (value, folder) => {
    const on = item();
    git(on.repo, "config", "core.hooksPath", value);
    const given = await withHooksOf(on.repo, null, { ...process.env, HOME: on.base, GIT_CONFIG_COUNT: "0" });
    expect([given.GIT_CONFIG_COUNT, given.GIT_CONFIG_KEY_0, given.OWLERY_HOOKS_AT]).toEqual(["1", "core.hooksPath", folder(realpathSync(on.repo), on.base)]);
  });

  it("are given no setting where the configuration names no folder and a new worktree reads the same hooks", async () => {
    const on = item();
    git(on.repo, "config", "hook.lint.event", "post-checkout");
    git(on.repo, "config", "hook.lint.command", "lint");
    const env = { ...process.env };
    expect(await withHooksOf(on.repo, null, env)).toBe(env);
    expect(await withHooksOf(on.repo, on.worktree, env)).toBe(env);
  });

  it("are given without the one that an include names for each linked worktree, by a reading that is kept too", async () => {
    const on = item();
    const included = join(on.base, "included");
    writeFileSync(included, '[hook "x"]\n\tevent = post-checkout\n\tcommand = x\n');
    git(on.repo, "config", "includeIf.gitdir:**/worktrees/**.path", included);
    const env = { ...process.env, GIT_CONFIG_COUNT: "0" };
    for (let time = 0; time < 3; time++) expect(await withHooksOf(on.repo, on.worktree, env)).toMatchObject({ GIT_CONFIG_COUNT: "3", GIT_CONFIG_KEY_0: "hook.x.event", GIT_CONFIG_VALUE_0: "", GIT_CONFIG_KEY_1: "hook.x.enabled", GIT_CONFIG_VALUE_1: "false", GIT_CONFIG_KEY_2: "core.hooksPath" });
  });
});

describe("the names of the hooks the configuration names", () => {
  /** How many gits of the work read the configuration for the rule, and how many were started in all. */
  const counted = async (work: () => Promise<unknown>): Promise<[read: number, all: number]> => {
    const started = await traced(async () => void (await work()));
    return [started.filter((args) => args.join(" ") === CONFIG_OF_HOOKS.join(" ")).length, started.length];
  };

  // A wait that measures time on purpose: a reading that asked only whether a file is older than itself would be kept after it.
  const settled = () => pause(5, "the millisecond a file was written in");

  it("are read by one git for the reads of a worktree while its configuration's files stay as they are, and again once one of them, or a file it includes, is written (S9)", async () => {
    const on = item();
    const included = join(on.base, "included");
    git(on.repo, "config", "include.path", included);
    const read = () => gitText(on.worktree, ["rev-parse", "HEAD"]);
    const reads = async () => (await read(), await read(), await read());
    // The first reading names a file no look came before, so the second is the first that is kept.
    expect(await counted(reads)).toEqual([2, 5]);
    expect(await counted(reads)).toEqual([0, 3]);
    // A hook of the configuration written later is off from the next git on.
    writeFileSync(included, `[hook "late"]\n\tevent = post-index-change\n\tcommand = "${on.notes("late")}; true"\n`);
    touch(on.worktree);
    expect(await counted(() => gitText(on.worktree, ["status", "--porcelain"]))).toEqual([1, 2]);
    expect(on.ran()).toEqual([]);
    touch(on.worktree);
    git(on.worktree, "status");
    expect(on.ran()).toEqual(["late"]);
    git(on.repo, "config", "owlery.any", "value");
    expect(await counted(reads)).toEqual([1, 4]);
    // A git with no repository reads the configuration of the person and of the machine alone.
    const none = () => hookEnvironment(on.worktree, { ...process.env, GIT_DIR: devNull });
    expect(await counted(async () => (await none(), await none(), await none()))).toEqual([1, 1]);
  });

  /** Has the configuration of the repository at `folder` name a hook of a commit that notes `name`. */
  const configures = (on: Item, folder: string, name: string): void => {
    git(folder, "config", `hook.${name}.event`, "pre-commit");
    git(folder, "config", `hook.${name}.command`, `${on.notes(name)}; true`);
  };
  const commits = (folder: string) => gitText(folder, ["commit", "--quiet", "--allow-empty", "-m", "one"]);
  /** The worktree with a submodule in it. */
  const holding = async () => {
    const on = item();
    adds(on.worktree, library(cleanups));
    return { ...on, sub: join(on.worktree, SUB) };
  };

  /**
   * Puts a `git` before the real one on the case's `PATH` that holds the first
   * call `when` holds for, a test of the shell: it runs the real git, and gives
   * what that printed once `goes` was called. `held` waits until it holds one.
   */
  function holdsOne(on: Item, when: string) {
    const bin = join(on.base, "holding");
    const [is, gone, printed] = ["is", "gone", "printed"].map((name) => join(on.base, `held-${name}`)) as [string, string, string];
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `export PATH='${path}'\nif [ ! -e '${is}' ] && ${when}; then\ngit "$@" > '${printed}'; code=$?\n: > '${is}'\nwhile [ ! -e '${gone}' ] && [ -e "$0" ]; do sleep 0.02; done\ncat '${printed}'; exit $code\nfi\nexec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    return { held: () => until(() => (existsSync(is) ? true : undefined), "the git the case holds"), goes: () => writeFileSync(gone, "") };
  }

  it.each<[string, (on: Item & { sub: string }) => Promise<unknown>]>([
    ["before the read of it", async (on) => {
      git(on.repo, "config", "owlery.any", "value");
      await settled();
      await gitText(on.sub, ["rev-parse", "HEAD"]);
    }],
    ["during the read of it", async (on) => {
      const hold = holdsOne(on, `[ "$1" != config ] && [ "$(pwd -P)" = "$(cd '${on.sub}' && pwd -P)" ]`);
      const read = repositoriesIn(on.worktree);
      await hold.held();
      git(on.repo, "config", "owlery.any", "value");
      await settled();
      hold.goes();
      await read;
    }],
  ])("are the worktree's own after a read of a submodule in it, where the repository's configuration was written %s", async (_, reads) => {
    const on = await holding();
    configures(on, on.repo, "lint");
    await settled();
    await gitText(on.worktree, ["rev-parse", "HEAD"]);
    await reads(on);
    await commits(on.worktree);
    expect(on.ran()).toEqual([]);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["lint"]);
  });

  it("are the submodule's own after a read of the worktree around it, and follow a switch of the submodule to a branch an include asks for", async () => {
    const on = await holding();
    configures(on, on.sub, "inner");
    const included = join(on.base, "included");
    writeFileSync(included, `[hook "branch"]\n\tevent = pre-commit\n\tcommand = "${on.notes("branch")}; true"\n`);
    git(on.sub, "config", "includeIf.onbranch:other.path", included);
    git(on.sub, "config", "user.name", "Owl");
    git(on.sub, "config", "user.email", "owl@owlery.invalid");
    await settled();
    await gitText(on.worktree, ["rev-parse", "HEAD"]);
    await commits(on.sub);
    await commits(on.sub);
    expect(on.ran()).toEqual([]);
    git(on.sub, "switch", "--quiet", "-c", "other");
    await commits(on.sub);
    expect(on.ran()).toEqual([]);
    git(on.sub, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["branch", "inner"]);
  });

  it("are read anew in a folder of the worktree once a repository was made in it", async () => {
    const on = item();
    const inside = join(on.worktree, "inside");
    mkdirSync(inside);
    await gitText(inside, ["rev-parse", "HEAD"]);
    await gitText(inside, ["rev-parse", "HEAD"]);
    git(inside, "init", "--quiet");
    configures(on, inside, "made");
    await commits(inside);
    expect(on.ran()).toEqual([]);
    git(inside, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["made"]);
  });

  it("are read anew in a submodule whose `.git` file names another git directory since", async () => {
    const on = await holding();
    const other = join(on.base, "other");
    git(on.base, "init", "--quiet", other);
    configures(on, other, "swapped");
    await gitText(on.sub, ["rev-parse", "HEAD"]);
    await gitText(on.sub, ["rev-parse", "HEAD"]);
    writeFileSync(join(on.sub, ".git"), `gitdir: ${join(other, ".git")}\n`);
    await commits(on.sub);
    expect(on.ran()).toEqual([]);
    git(on.sub, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["swapped"]);
  });

  it.each<[string, (on: Item, other: string) => [env: Record<string, string>, file: string]]>([
    ["the configuration of the repository `GIT_DIR` names", (_, other) => [{ GIT_DIR: join(other, ".git") }, join(other, ".git", "config")]],
    ["the configuration of the repository `GIT_COMMON_DIR` names", (_, other) => [{ GIT_COMMON_DIR: join(other, ".git") }, join(other, ".git", "config")]],
    ["a file the environment includes", (on) => [{ GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "include.path", GIT_CONFIG_VALUE_0: join(on.base, "given") }, join(on.base, "given")]],
    ["a file the environment names from the folder on", (on) => [{ GIT_CONFIG_GLOBAL: "from-the-folder" }, join(on.worktree, "from-the-folder")]],
  ])("are read each time where %s can come to stand unseen", async (_, names) => {
    const on = item();
    const other = join(on.base, "other");
    git(on.base, "init", "--quiet", other);
    const [env, file] = names(on, other);
    rmSync(file, { force: true });
    const given = async () => givesSetting(await hookEnvironment(on.worktree, { ...process.env, ...env }), "hook.late.enabled");
    await given();
    expect(await given()).toBe(false);
    writeFileSync(file, '[hook "late"]\n\tevent = pre-commit\n\tcommand = true\n');
    expect(await given()).toBe(true);
  });

  it.each<[string, (included: string, later: string) => void]>([
    ["is written", (included, later) => writeFileSync(included, readFileSync(later))],
    ["comes to be another, older file", (included, later) => {
      rmSync(included);
      symlinkSync(later, included);
    }],
  ])("are read again where a file of the configuration %s while git reads", async (_, changes) => {
    const on = item();
    const [first, later, included] = ["first", "later", "included"].map((name) => join(on.base, name)) as [string, string, string];
    writeFileSync(first, "");
    writeFileSync(later, `[hook "late"]\n\tevent = pre-commit\n\tcommand = "${on.notes("late")}; true"\n`);
    symlinkSync(first, included);
    git(on.repo, "config", "include.path", included);
    const read = () => gitText(on.worktree, ["rev-parse", "HEAD"]);
    // The stand-in stands before the first reading, since the path is part of what a reading is kept by.
    const armed = join(on.base, "armed");
    const hold = holdsOne(on, `[ -e '${armed}' ] && [ "$1" = config ]`);
    await read();
    await read();
    git(on.repo, "config", "owlery.any", "value");
    writeFileSync(armed, "");
    const reading = read();
    await hold.held();
    changes(included, later);
    hold.goes();
    await reading;
    await commits(on.worktree);
    expect(on.ran()).toEqual([]);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["late"]);
  });

  it("are read again once a file changed that the configuration includes by a `..` after a link, which git reads from where the link leads (#2207)", async () => {
    const on = item();
    mkdirSync(join(on.repo, "tools", "git"), { recursive: true });
    symlinkSync("../tools/git", join(on.repo, ".git", "team"));
    write(on.repo, "tools/included", "");
    git(on.repo, "config", "include.path", "team/../included");
    await settled();
    await commits(on.worktree);
    await commits(on.worktree);
    write(on.repo, "tools/included", `[hook "late"]\n\tevent = pre-commit\n\tcommand = "${on.notes("late")}; true"\n`);
    await commits(on.worktree);
    expect(on.ran()).toEqual([]);
    git(on.worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
    expect(on.ran()).toEqual(["late"]);
  });

  it("are read for each environment of its own, so a hook of the settings one names is off in it", async () => {
    const on = item();
    const global = join(on.base, "global");
    writeFileSync(global, `[hook "theirs"]\n\tevent = post-index-change\n\tcommand = "${on.notes("theirs")}; true"\n`);
    await gitText(on.worktree, ["rev-parse", "HEAD"]);
    const env = { ...process.env, GIT_CONFIG_GLOBAL: global, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "owlery.given", GIT_CONFIG_VALUE_0: "yes" } as Record<string, string>;
    touch(on.worktree);
    expect((await commitRunner({ env })(on.worktree, ["status", "--porcelain"])).code).toBe(0);
    expect(on.ran()).toEqual([]);
    const given = await hookEnvironment(on.worktree, env);
    expect([given?.GIT_CONFIG_COUNT, given?.GIT_CONFIG_KEY_0, given?.GIT_CONFIG_KEY_1, given?.GIT_CONFIG_KEY_2]).toEqual(["3", "owlery.given", "core.hooksPath", "hook.theirs.enabled"]);
  });

  it("stop every git of the worktree where the configuration does not parse, with git's own words given as of a git that failed (S8)", async () => {
    const on = item();
    write(on.repo, ".git/config", `${readFileSync(join(on.repo, ".git/config"), "utf8")}[broken\n`);
    const words = /^fatal: bad config line \d+ in file \S+config$/u;
    const started = await traced(async () => {
      await expect(gitText(on.worktree, ["status"])).rejects.toThrow(words);
      expect(await gitIn(on.worktree, ["status"])).toEqual({ failed: true, said: expect.stringMatching(words) as string, printed: [] });
      expect(await commitRunner()(on.worktree, ["status"])).toMatchObject({ code: 128, ended: null, said: expect.stringMatching(words) as string });
      await expect(snapshotWorktree(on.worktree, join(on.base, "snapshots"))).rejects.toThrow(words);
      await expect(remoteBranchHead({ cwd: on.worktree, env: { ...process.env } as Record<string, string>, limitMs: 60_000 }, "origin", "main")).rejects.toThrow("bad config line");
      await expect(earlierReleases(on.worktree)).rejects.toThrow("bad config line");
    });
    expect(started.filter((args) => args.join(" ") !== CONFIG_OF_HOOKS.join(" "))).toEqual([]);
  });

  it("are read within the limit and the signal of the git they are read for, and no git starts after either", async () => {
    const on = item();
    const bin = join(on.base, "bin");
    const asked = join(on.base, "asked.txt");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    const held = hangingProgram(cleanups, join(bin, "git"), join(on.base, "hung.txt"), { body: `echo "$1" >> '${asked}'` });
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    expect(await commitRunner({ limitMs: SHORT_LIMIT_MS })(on.worktree, ["commit"])).toMatchObject({ code: null, ended: notEnded("commit") });
    const closing = new AbortController();
    const ending = commitRunner({ ended: closing.signal, aborted: endedAtClose })(on.worktree, ["commit"]);
    await expect.poll(() => held.hung().length).toBe(2);
    closing.abort();
    expect(await ending).toMatchObject({ code: null, ended: "git commit was ended as Owlery's daemon closed" });
    expect(await held.ended()).toBe(2);
    expect(readFileSync(asked, "utf8")).toBe("config\nconfig\n");
  });
});

describe("the files a repository's configuration comes from", () => {
  it("are each file it includes in one of its worktrees, whether or not it stands, its condition holds or another included file names it, and the files of a worktree's own configuration, past one that git cannot read (S48 of #314)", async () => {
    const on = item();
    const common = join(on.repo, ".git");
    const own = join(common, "worktrees", "item");
    const other = join(on.base, "other");
    git(on.repo, "worktree", "add", "--quiet", "--detach", other);
    const home = join(on.base, "home");
    write(home, ".gitconfig", `[include]\n\tpath = ~/of-the-home\n[includeIf "onbranch:elsewhere"]\n\tpath = ${join(common, "by-the-person")}\n`);
    git(on.repo, "config", "include.path", "stands");
    git(on.repo, "config", "includeIf.gitdir:**/worktrees/other.path", "for-the-other");
    write(common, "stands", "[include]\n\tpath = team/none\n[user]\n\tname = Team\n");
    write(common, "for-the-other", "[include]\n\tpath = deep\n");
    write(common, "deep", "[include\n");
    write(common, "worktrees/other/config.worktree", "[include]\n\tpath = of-the-other\n");
    const { GIT_CONFIG_GLOBAL: _, ...env } = process.env;
    const files = await configurationSources(on.worktree, { ...env, HOME: home });
    const real = (path: string): string => join(realpathSync(on.repo), ".git", path);
    expect(files.sort()).toEqual([
      join(home, ".gitconfig"),
      join(home, "of-the-home"),
      join(common, "by-the-person"),
      ...["config", "stands", "team/none", "for-the-other", "deep", "config.worktree", "worktrees/item/config.worktree", "worktrees/other/config.worktree", "worktrees/other/of-the-other"].map(real),
    ].sort());
    expect(existsSync(join(own, "config.worktree"))).toBe(false);
  });

  it("are one whose path git alone can read only where git reads a setting from it in the folder, where git names it (#2207)", async () => {
    const on = item();
    const common = join(realpathSync(on.repo), ".git");
    write(common, "read", "[owl]\n\tis = here\n");
    write(common, "holds-none", "");
    write(common, "holds-not", "[owl]\n\tis = elsewhere\n");
    const prefixed = (name: string): string => `%(prefix)/${"../".repeat(12)}${join(common, name).slice(1)}`;
    for (const name of ["read", "holds-none", "none"]) git(on.repo, "config", "--add", "include.path", prefixed(name));
    git(on.repo, "config", "includeIf.gitdir:/no/such/.path", prefixed("holds-not"));
    const files = await configurationSources(on.worktree);
    expect(files.map((file) => resolve(file)).filter((file) => file.startsWith(common))).toEqual(["config", "read", "config.worktree", "worktrees/item/config.worktree"].map((name) => join(common, name)));
  });

  it("are named as git finds them, with a `..` after a link left to the system, and end where files include each other by one (#2207)", async () => {
    const on = item();
    const common = join(realpathSync(on.repo), ".git");
    git(on.repo, "config", "include.path", "team/../here");
    git(on.repo, "config", "includeIf.gitdir:/no/such/.path", "round");
    symlinkSync(".", join(common, "team"));
    write(on.repo, "here", "[include]\n\tpath = beside\n[owl]\n\tis = here\n");
    write(common, "round", "[include]\n\tpath = ../.git/round\n");
    const files = await configurationSources(on.worktree);
    const ofTheRepository = files.filter((file) => file.startsWith(common));
    expect(ofTheRepository).toEqual(["config", "team/../here", "team/../beside", "round", "config.worktree", "worktrees/item/config.worktree", "../.git/round"].map((name) => `${common}/${name}`));
  });
});
