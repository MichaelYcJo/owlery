// layer: process
// Where a `git` and a `gh` of Owlery's start for a folder
// (`src/daemon/worktree-starts.ts`, #2201): in the main checkout for a linked
// worktree, whatever stands there by the program's name, and in the folder
// itself for any other; and which folder is searched where `PATH` names one
// in a linked worktree. Most cases stand a version manager's shim first on
// `PATH`, which starts the program that a file of the folder it starts in
// names, and read which one ran. The programs a configuration names are
// `git-programs.test.ts`'s, a folder that `PATH` names by a relative path at a
// start for a worktree and what `gh`'s own git is given
// `git-remote-programs.test.ts`'s, and the hooks `git-hooks.test.ts`'s.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { asMade } from "../src/daemon/as-made";
import { commitRunner } from "../src/daemon/bounded-git";
import { sourceFiles } from "../src/daemon/diff-reads";
import { gitStart, hookEnvironment, pathAt, startOf, startWithoutHooks } from "../src/daemon/git-hooks";
import { createPullRequest, editPullRequest, mergePullRequest, openPullRequests, pushCommit, remoteBranchHead, repositoryFacts, runProcess, viewPullRequest } from "../src/daemon/github";
import { PullRequestSubject } from "../src/daemon/daemon-pull-request";
import { ShellPath } from "../src/daemon/login-shell";
import { filesUnderThreads } from "../src/daemon/record-at-commit";
import { SourceReads } from "../src/daemon/source-reads";
import { commitRecords } from "../src/daemon/stage-commit";
import { lookInside } from "../src/daemon/submodule-look";
import { mergeBase } from "../src/daemon/take-base";
import { fetchBase } from "../src/daemon/worktree-bases";
import { git as gitText } from "../src/daemon/worktree-git";
import { removeWorktree } from "../src/daemon/worktree-loss";
import { addWorktree } from "../src/daemon/worktree-making";
import { repositoryOfSync } from "../src/daemon/worktree-repository";
import { snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { checkoutsFrom } from "../src/daemon/worktree-starts";
import { ownPath } from "./own-repository";
import { commitFile, git } from "./repositories";
import { standIn, standInAsStarted } from "./stand-ins";
import { adds, library, SUB } from "./submodule-worktrees";
import { cleanups, clone, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  checkoutsFrom(() => []);
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const BRANCH = "feat/item";
const DIRECTORY = "agentory/threads/1-item";
const TRAILER = "AICD-Routing: 1-item";
const LIMIT_MS = 60_000;

/** The file a shim reads in the folder it starts in, which holds the full path of the program it starts. */
const PICKS = ".picks";

/**
 * A clone with a linked worktree, and a shim of the program `name` first on
 * the case's `PATH`. Each of the two checkouts picks a program of its own,
 * which notes whose pick it is and then does `does`, the real git where none
 * is given. `ran` gives who was picked since the last ask, each once, and
 * `plainly` does something of the case's own past the shim.
 */
function shimmed(name: "git" | "gh" = "git", does?: string) {
  const made = clone();
  const worktree = join(made.base, "it's an item");
  git(made.repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  const path = process.env.PATH ?? "";
  const marks = join(made.base, "marks.txt");
  const bin = join(made.base, "shims");
  mkdirSync(bin);
  standInAsStarted(join(bin, name), `[ -e ${PICKS} ] || { echo "no version is set for $(pwd -P)" >&2; exit 126; }\nexec "$(cat ${PICKS})" "$@"`);
  const picks = (folder: string, who: string): void => {
    const program = join(made.base, `${who}-${name}`);
    standInAsStarted(program, `echo '${who}' >> '${marks}'\n${does ?? `PATH='${path}' exec git "$@"`}`);
    writeFileSync(join(folder, PICKS), program);
  };
  picks(made.repo, "main");
  picks(worktree, "stage");
  for (const folder of [made.repo, worktree]) writeFileSync(join(git(folder, "rev-parse", "--path-format=absolute", "--git-common-dir").trim(), "info", "exclude"), `${PICKS}\n`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => void (process.env.PATH = path));
  const ran = (): string[] => {
    const lines = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
    rmSync(marks, { force: true });
    return [...new Set(lines)].sort();
  };
  const plainly = <T>(act: () => T): T => {
    const shims = process.env.PATH;
    process.env.PATH = path;
    try {
      return act();
    } finally {
      process.env.PATH = shims;
    }
  };
  return { ...made, worktree, picks, ran, plainly, real: path };
}
type Shimmed = ReturnType<typeof shimmed>;

/** The ways a session puts a folder of its own in the worktree, in the place of one that stands there, though no command of its can make a `.git` there: each from a repository it made outside, whose files it writes. */
const PUTS: [string, (own: string, place: string) => void][] = [
  ["a linked worktree of a repository of its own, moved there", (own, place) => {
    git(own, "worktree", "add", "--quiet", "--detach", `${own}-ready`);
    renameSync(`${own}-ready`, place);
  }],
  ["a link that leads out to one", (own, place) => symlinkSync(own, place)],
];

/** A repository a session made outside the worktree, with a commit. */
function ownOf(base: string): string {
  const own = join(base, "scratch");
  git(base, "init", "--quiet", own);
  commitFile(own, "a.md");
  return own;
}

const environment = (): Record<string, string> => ({ ...process.env }) as Record<string, string>;
const cliOf = (on: Shimmed, cwd = on.worktree) => ({ gh: ["gh"] as [string], cwd, env: environment(), limitMs: LIMIT_MS });

describe("a `git` that starts the program a file of its folder names", () => {
  it.each<[string, (on: Shimmed) => unknown, (on: Shimmed) => unknown, unknown]>([
    ["a read of the worktree's changes", (on) => sourceFiles({ worktree: on.worktree, branch: BRANCH, baseCommit: null, baseBranch: null }, { kind: "unstaged" }), (on) => git(on.worktree, "status", "--porcelain"), " M README.md\n"],
    ["the commit of a record", async (on) => {
      const record = join(on.worktree, DIRECTORY, "routing.md");
      mkdirSync(dirname(record), { recursive: true });
      writeFileSync(record, "# Routing\n");
      await commitRecords({ worktree: on.worktree, branch: BRANCH, directory: dirname(record) }, [record], "chore: declare the routing");
    }, (on) => git(on.worktree, "log", "-1", "--format=%s"), "chore: declare the routing\n"],
    ["the merge of the base", async (on) => on.plainly(() => git(on.worktree, "checkout", "--quiet", "--", "README.md")) === "" && mergeBase(on.worktree, BRANCH, { name: "main", commit: on.plainly(() => commitOf(on.repo, "main")) }, [TRAILER]), (on) => git(on.worktree, "log", "-1", "--format=%s"), `Merge branch 'main' into ${BRANCH}\n`],
    ["the snapshot of a turn", (on) => snapshotWorktree(on.worktree, join(on.base, "snapshots")), (on) => existsSync(join(on.base, "snapshots")), true],
    ["the push of a branch", (on) => pushCommit(cliOf(on), "origin", on.plainly(() => commitOf(on.worktree, "HEAD")), "sent"), (on) => commitOf(on.origin, "sent") === commitOf(on.worktree, "HEAD"), true],
    ["the read of a remote's branch", async (on) => expect(await remoteBranchHead(cliOf(on), "origin", "main")).toBe(on.plainly(() => commitOf(on.origin, "main"))), () => null, null],
    ["the fetch of a base", async (on) => expect(await fetchBase(on.worktree, "origin/main")).toMatchObject({ fetch: "fetched" }), () => null, null],
    ["the read of a folder's files", async (on) => expect(await new SourceReads().checkoutTree(on.worktree, "HEAD")).toBeDefined(), () => null, null],
    ["the read of the records at a commit", async (on) => expect([...(await filesUnderThreads(on.worktree, "HEAD", undefined, "docs")).keys()]).toEqual([]), () => null, null],
    ["the read of a folder's repository at the daemon's start", (on) => expect(repositoryOfSync(on.worktree)).toBe(on.repo), () => null, null],
    ["a git that runs no hook anywhere", async (on) => expect(await commitRunner({ hooks: "none" })(on.worktree, ["rev-parse", "--show-toplevel"])).toMatchObject({ code: 0, said: on.worktree }), () => null, null],
    ["a git given the environment of the worktree it enters", async (on) => expect(await commitRunner({ hooks: { of: on.worktree } })(on.worktree, ["rev-parse", "--show-toplevel"])).toMatchObject({ code: 0, said: on.worktree }), () => null, null],
    ["a git whose environment stands already", async (on) => expect(await commitRunner({ hooks: "given", env: environment() })(on.worktree, ["rev-parse", "--show-toplevel"])).toMatchObject({ code: 0, said: on.worktree }), () => null, null],
  ])("is the main checkout's pick at %s, which does in the worktree what it did (S1)", async (_, act, left, is) => {
    const on = shimmed();
    commitFile(on.repo, "more.md");
    writeFileSync(join(on.worktree, "README.md"), "a stage wrote this\n");
    on.ran();
    // A git that starts in the worktree is the worktree's pick, so the act below could be.
    git(on.worktree, "rev-parse", "HEAD");
    expect(on.ran()).toEqual(["stage"]);
    await act(on);
    expect(on.ran()).toEqual(["main"]);
    expect(on.plainly(() => left(on))).toEqual(is);
  });

  it("is the main checkout's pick at the making and the removal of a worktree, and at a look into a submodule (S1)", async () => {
    const on = shimmed();
    const other = join(on.base, "other");
    await addWorktree(on.repo, other, ["--detach"], "main");
    expect([on.ran(), existsSync(join(other, "README.md"))]).toEqual([["main"], true]);
    await removeWorktree(on.repo, other, false);
    expect([on.ran(), existsSync(other)]).toEqual([["main"], false]);
    on.plainly(() => adds(on.worktree, library(cleanups)));
    on.picks(join(on.worktree, SUB), "submodule");
    on.ran();
    expect(await lookInside(on.worktree)).toHaveLength(1);
    expect(on.ran()).toEqual(["main"]);
  });

  it.each(PUTS)("is the main checkout's pick for a submodule whose place a session gave to %s", async (_, puts) => {
    const on = shimmed();
    on.plainly(() => adds(on.worktree, library(cleanups)));
    const own = on.plainly(() => ownOf(on.base));
    on.picks(own, "session");
    const sub = join(on.worktree, SUB);
    rmSync(sub, { recursive: true });
    on.plainly(() => puts(own, sub));
    await lookInside(on.worktree);
    expect((await gitText(sub, ["rev-parse", "--is-inside-work-tree"])).trim()).toBe("true");
    expect(on.ran()).toEqual(["main"]);
    expect(await gitStart(sub)).toMatchObject({ cwd: on.repo, first: ["-C", sub] });
    // It runs no hook either, since a session wrote them.
    expect((await gitStart(sub)).env).toMatchObject({ GIT_CONFIG_KEY_0: "core.hooksPath", GIT_CONFIG_VALUE_0: "/dev/null" });
    // The configuration of the session's repository names a main checkout for itself alone.
    on.plainly(() => git(own, "config", "core.worktree", own));
    expect(await gitStart(sub)).toMatchObject({ cwd: on.repo });
  });

  it("is looked for in every module that starts one by itself, each of which a case above asks", () => {
    const folder = ownPath("apps/desktop/src", __filename);
    const files = readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".ts"));
    // `github.ts#runProcess` starts the command it is given, and its callers name git to it.
    const starts = files.filter((file) => /(?<!runProcess)\(\s*["'`]git["'`]\s*,/u.test(readFileSync(join(folder, file), "utf8").replace(/^\s*(?:\/\/|\*|\/\*\*).*$/gmu, "")));
    expect(starts.sort()).toEqual(["bounded-git", "git-hooks", "record-at-commit", "source-reads", "worktree-bases", "worktree-repository", "worktree-snapshot"].map((name) => `daemon/${name}.ts`));
  });

  it("starts in `/`, told the worktree, where Owlery knows no main checkout of it, and its answer is the worktree's (S4)", async () => {
    const on = shimmed();
    git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git"));
    process.env.PATH = on.real;
    expect(await gitStart(on.worktree)).toMatchObject({ cwd: "/", first: ["-C", on.worktree] });
    expect((await gitText(on.worktree, ["rev-parse", "--show-toplevel"])).trim()).toBe(on.worktree);
    checkoutsFrom(() => [on.repo]);
    expect(await gitStart(on.worktree)).toMatchObject({ cwd: on.repo, first: ["-C", on.worktree] });
    // A checkout that Owlery keeps and that is gone is none, and so is a gone one that the repository's configuration names.
    renameSync(on.repo, join(on.base, "moved"));
    expect(await gitStart(on.worktree)).toMatchObject({ cwd: "/" });
    git(on.worktree, "config", "core.worktree", on.repo);
    checkoutsFrom(() => [join(on.base, "moved")]);
    expect(await gitStart(on.worktree)).toMatchObject({ cwd: join(on.base, "moved") });
    git(on.worktree, "config", "--unset", "core.worktree");
    expect((await gitText(on.worktree, ["rev-parse", "--show-toplevel"])).trim()).toBe(on.worktree);
  });

  it("starts in its folder, with no argument before its own, in a main checkout and in no repository (S5)", async () => {
    const on = shimmed();
    expect(await gitStart(on.repo)).toMatchObject({ cwd: on.repo, first: [] });
    expect(await gitStart(on.base)).toMatchObject({ cwd: on.base, first: [] });
  });

  it("starts in the main checkout also where a link outside the worktree leads to it, and where the folder in it stands no more", async () => {
    const on = shimmed();
    const link = join(on.base, "link");
    symlinkSync(on.worktree, link);
    expect(await gitStart(link)).toMatchObject({ cwd: on.repo, first: ["-C", link] });
    const gone = join(on.worktree, "gone");
    expect(await startOf(gone)).toEqual({ cwd: on.repo, first: ["-C", gone] });
  });
});

describe("a worktree whose git folder stands in it", () => {
  it("has its git start in the main checkout, as where a `.git` file names that folder", async () => {
    const on = shimmed();
    const own = git(on.worktree, "rev-parse", "--absolute-git-dir").trim();
    rmSync(join(on.worktree, ".git"));
    renameSync(own, join(on.worktree, ".git"));
    writeFileSync(join(on.worktree, ".git", "commondir"), `${join(on.repo, ".git")}\n`);
    expect(git(on.worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim()).toBe(join(on.repo, ".git"));
    expect(await gitStart(on.worktree)).toMatchObject({ cwd: on.repo, first: ["-C", on.worktree] });
  });
});

describe("a `gh` that starts the program a file of its folder names", () => {
  /** What each pick of `gh` prints: the folder it stands in and the repository its remote names, with the answer a call reads before it where the call reads one. */
  const TELLS = (on: string): string => `printf '%s\\n%s\\n' "$(pwd -P)" "$(git config remote.origin.url)" >> '${on}'\ncase "$1 $2" in "pr list") echo '[]' ;; *) echo '{}' ;; esac`;

  it.each<[string, (on: Shimmed) => Promise<unknown>]>([
    ["lists the open pull requests of the branch", (on) => openPullRequests(cliOf(on), BRANCH)],
    ["opens one", (on) => createPullRequest(cliOf(on), { branch: BRANCH, base: "main", title: "feat: one", bodyFile: join(on.base, "body.md") })],
    ["reads one", (on) => viewPullRequest(cliOf(on), "https://github.com/owl/project/pull/1")],
    ["rewrites one", (on) => editPullRequest(cliOf(on), "https://github.com/owl/project/pull/1", join(on.base, "body.md"))],
    ["merges one", (on) => mergePullRequest(cliOf(on), "https://github.com/owl/project/pull/1", "squash", "0".repeat(40), null)],
    ["reads the repository", (on) => repositoryFacts(cliOf(on))],
  ])("is the main checkout's pick where Owlery %s, for the worktree's repository (S2)", async (_, call) => {
    const told = join(repository("told").base, "told.txt");
    const on = shimmed("gh", TELLS(told));
    // What the stand-in prints is no answer of GitHub's, which a call may say.
    await call(on).catch(() => undefined);
    expect([on.ran(), readFileSync(told, "utf8")]).toEqual([["main"], `${on.repo}\n${on.origin}\n`]);
  });

  it("starts in the folder a person added the repository by where its git directory stands apart, and not at all where that folder is gone (S4)", async () => {
    const told = join(repository("told").base, "told.txt");
    const on = shimmed("gh", TELLS(told));
    git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git"));
    checkoutsFrom(() => [on.repo]);
    await repositoryFacts(cliOf(on)).catch(() => undefined);
    expect([on.ran(), readFileSync(told, "utf8")]).toEqual([["main"], `${on.repo}\n${on.origin}\n`]);
    renameSync(on.repo, join(on.base, "moved"));
    await expect(repositoryFacts(cliOf(on))).rejects.toThrow(`Owlery finds no main checkout of the repository that the worktree ${on.worktree} belongs to`);
    expect(on.ran()).toEqual([]);
  });

  it("asks for the repository a person keeps inside a worktree of another one, and for that of a worktree of it (S2)", async () => {
    const told = join(repository("told").base, "told.txt");
    const on = shimmed("gh", TELLS(told));
    const inner = join(on.worktree, "inner");
    git(on.base, "clone", "--quiet", on.origin, inner);
    git(inner, "config", "remote.origin.url", "https://github.com/owl/inner");
    const beside = join(on.base, "beside");
    git(inner, "worktree", "add", "--quiet", "--detach", beside);
    on.picks(inner, "inner");
    // A git there starts outside the outer worktree, where a session could have made the inner repository.
    expect(await gitStart(beside)).toMatchObject({ cwd: on.repo, first: ["-C", beside] });
    for (const folder of [inner, beside]) {
      rmSync(told, { force: true });
      await repositoryFacts(cliOf(on, folder)).catch(() => undefined);
      expect([on.ran(), readFileSync(told, "utf8")]).toEqual([["inner"], `${inner}\nhttps://github.com/owl/inner\n`]);
    }
    // And for a linked worktree that a person keeps in the outer one, whose main checkout stands outside.
    const apart = repository("apart").repo;
    const kept = join(on.worktree, "kept");
    git(apart, "worktree", "add", "--quiet", "--detach", kept);
    expect(await gitStart(kept, undefined, {}, { gh: true })).toMatchObject({ cwd: apart, first: [] });
    expect(await gitStart(kept)).toMatchObject({ cwd: on.repo, first: ["-C", kept] });
  });
});

describe("a folder of `PATH` in a linked worktree", () => {
  /** A repository with a linked worktree, where each holds `tools` with a program `name` that notes whose it is. */
  function tooled(...names: string[]) {
    const made = repository();
    const worktree = join(made.base, "item");
    git(made.repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
    const marks = join(made.base, "marks.txt");
    const path = process.env.PATH ?? "";
    for (const [folder, who] of [[made.repo, "main"], [worktree, "stage"]] as const) {
      mkdirSync(join(folder, "tools"));
      for (const name of names) standIn(join(folder, "tools", name), `echo '${who} ${name}' >> '${marks}'\n[ ${name} = gh ] || PATH='${path}' exec git "$@"`);
    }
    const ran = (): string[] => {
      const lines = existsSync(marks) ? readFileSync(marks, "utf8").trim().split("\n") : [];
      rmSync(marks, { force: true });
      return [...new Set(lines)].sort();
    };
    return { ...made, worktree, ran, path, tools: join(worktree, "tools") };
  }

  it.each([["its full path", false], ["a link to it", true]])("named by %s is the main checkout's, for a git and a gh of the worktree, of the main checkout and of another repository, and for what git starts (S3)", async (_, byLink) => {
    const on = tooled("git", "gh");
    const other = repository("other").repo;
    const link = join(on.base, "link");
    symlinkSync(on.tools, link);
    const env = { ...process.env, PATH: `${byLink ? link : on.tools}:${on.path}` } as Record<string, string>;
    for (const cwd of [on.worktree, on.repo, other]) {
      expect((await runProcess("git", ["rev-parse", "--show-toplevel"], { cwd, env, limitMs: LIMIT_MS })).out.trim()).toBe(cwd);
      expect(on.ran()).toEqual(["main git"]);
      await runProcess("gh", ["pr", "view"], { cwd, env, limitMs: LIMIT_MS });
      expect(on.ran()).toEqual(["main gh"]);
      expect((await commitRunner({ env })(cwd, ["rev-parse", "HEAD"])).code).toBe(0);
      expect(on.ran()).toEqual(["main git"]);
      const cli = PullRequestSubject.prototype.githubCli.call({ options: {} } as never, env, cwd, "read the pull request");
      expect(cli.gh).toEqual([join(on.repo, "tools/gh")]);
    }
  });

  it.each(PUTS)("is the main checkout's where a session gave its place to %s, for a git and a gh", async (_, puts) => {
    const on = tooled("git", "gh");
    const own = ownOf(on.base);
    for (const name of ["git", "gh"]) standIn(join(own, name), `echo 'session ${name}' >> '${join(on.base, "marks.txt")}'`);
    git(own, "add", "--all");
    git(own, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "-m", "programs");
    rmSync(on.tools, { recursive: true });
    puts(own, on.tools);
    const env = { ...process.env, PATH: `${on.tools}:${on.path}` } as Record<string, string>;
    for (const cwd of [on.worktree, on.repo]) {
      for (const name of ["git", "gh"]) {
        await runProcess(name, ["--version"], { cwd, env, limitMs: LIMIT_MS });
        expect(on.ran()).toEqual([`main ${name}`]);
      }
      expect(PullRequestSubject.prototype.githubCli.call({ options: {} } as never, env, cwd, "read the pull request").gh).toEqual([join(on.repo, "tools/gh")]);
    }
  });

  it("is the main checkout's where a main checkout's start names it by a relative path, or by `~/` below a home that holds the worktree", async () => {
    const on = tooled("git");
    for (const named of ["../item/tools", "~/item/tools"]) {
      const env = { ...process.env, HOME: on.base, PATH: `${named}:${on.path}` } as Record<string, string>;
      expect((await hookEnvironment(on.repo, env))?.PATH?.split(":")[0]).toBe(join(on.repo, "tools"));
      await runProcess("git", ["rev-parse", "HEAD"], { cwd: on.repo, env, limitMs: LIMIT_MS });
      expect(on.ran()).toEqual(["main git"]);
    }
  });

  it.each([["git"], ["gh"]])("has a folder outside left out that holds a `%s` which is a link into one, for a start anywhere, whether or not its file stands", async (name) => {
    const on = tooled("git", "gh");
    const bin = join(on.base, "bin");
    mkdirSync(bin);
    symlinkSync(join(on.tools, name), join(bin, name));
    const env = { ...process.env, PATH: `${bin}:${on.repo}/tools:/usr/bin:/bin` } as Record<string, string>;
    for (const cwd of [on.worktree, on.repo]) {
      await runProcess(name, ["--version"], { cwd, env, limitMs: LIMIT_MS });
      // A git that reads the configuration ran before a `gh` of the worktree, and is the main checkout's too.
      expect(on.ran().filter((line) => line !== "main git" || name === "git")).toEqual([`main ${name}`]);
      rmSync(join(on.tools, name));
      expect(pathAt(cwd, env)).toBe(`${on.repo}/tools:/usr/bin:/bin`);
      writeFileSync(join(on.tools, name), "");
    }
    // So is the main checkout's folder that stands for one in the worktree, where it holds such a link.
    rmSync(join(on.repo, "tools", name));
    symlinkSync(join(on.tools, name), join(on.repo, "tools", name));
    expect(pathAt(on.worktree, { PATH: `${on.tools}:/usr/bin` })).toBe("/usr/bin");
    rmSync(join(on.repo, "tools", name));
    writeFileSync(join(on.repo, "tools", name), "");
    // A link to the main checkout's own, and one of another program, leave the folder as it stands.
    rmSync(join(bin, name));
    symlinkSync(join(on.repo, "tools", name), join(bin, name));
    symlinkSync(join(on.tools, name), join(bin, "other"));
    expect(pathAt(on.worktree, env)).toBe(env.PATH);
  });

  it("is named with its `gh`, and with why that one does not start, where it is left out and no other holds one, also where the login shell gave no PATH", async () => {
    const on = tooled("gh");
    const says = (folder: string, cwd = on.worktree, shellPath = new ShellPath({})): unknown => {
      try {
        return PullRequestSubject.prototype.githubCli.call({ options: {}, shellPath } as never, { PATH: `${folder}:/usr/bin:/bin` }, cwd, "read the pull request").gh;
      } catch (error) {
        return (error as Error).message;
      }
    };
    const passed = (gh: string): string => `Owlery does not start ${gh}, the gh on the PATH of the login shell, since its folder leads into a linked git worktree or holds a git or a gh that is a link into one, so Owlery cannot read the pull request; a gh in a folder of that PATH outside every linked worktree is started`;
    const bin = join(on.base, "bin");
    mkdirSync(bin);
    symlinkSync(join(on.tools, "gh"), join(bin, "gh"));
    expect(says(bin)).toBe(passed(join(bin, "gh")));
    const silent = new ShellPath({ SHELL: standIn(join(on.base, "zsh"), "exit 1") });
    expect(await silent.read()).toBeNull();
    expect(says(bin, on.worktree, silent)).toBe(`the login shell (${on.base}/zsh) gave Owlery no PATH, and ${passed(join(bin, "gh")).replace("the PATH of the login shell", "the PATH Owlery was started with")}`);
    // A folder of the home that leads into a worktree of a bare repository, which has no main checkout.
    const bare = join(on.base, "settings.git");
    const settings = join(on.base, "settings");
    git(on.base, "clone", "--quiet", "--bare", on.repo, bare);
    git(bare, "worktree", "add", "--quiet", "--detach", settings);
    mkdirSync(join(settings, "programs"));
    standIn(join(settings, "programs", "gh"), "true");
    const home = join(on.base, "home-programs");
    symlinkSync(join(settings, "programs"), home);
    expect(says(home, on.repo)).toBe(passed(join(home, "gh")));
    expect(says(`${home}:${on.repo}/tools`, on.repo)).toEqual([join(on.repo, "tools", "gh")]);
    expect(says(on.base)).toBe("no gh stands on the PATH of the login shell, so Owlery cannot read the pull request; GitHub's CLI is at https://cli.github.com");
  });

  it("stays as it is named where the path only turns back at the worktree's top", async () => {
    const on = tooled("git");
    const env = asMade({ PATH: `${on.worktree}/../bin:/usr/bin` });
    expect(await hookEnvironment(on.repo, env)).toBe(env);
  });

  it("is passed over where the main checkout has none at its place, and left out where Owlery knows no main checkout (S3)", async () => {
    const on = tooled("git");
    rmSync(join(on.repo, "tools"), { recursive: true });
    const env = { HOME: on.base, PATH: `${on.tools}:/usr/bin` };
    expect(pathAt(on.worktree, env)).toBe(`${join(on.repo, "tools")}:/usr/bin`);
    process.env.PATH = `${on.tools}:${on.path}`;
    cleanups.push(() => void (process.env.PATH = on.path));
    expect((await gitText(on.worktree, ["rev-parse", "--show-toplevel"])).trim()).toBe(on.worktree);
    expect(on.ran()).toEqual([]);
    process.env.PATH = on.path;
    git(on.repo, "init", "--quiet", "--separate-git-dir", join(on.base, "apart.git"));
    expect(pathAt(on.worktree, env)).toBe("/usr/bin");
    // With no folder left, no empty text stands, which would name the folder the program starts in.
    expect(pathAt(on.repo, { PATH: on.tools })).toBe("/dev/null");
  });

  it("is read so also before it stands, and where `GIT_EXEC_PATH` names it, while a folder of a main checkout or of no repository stays as it is named", async () => {
    const on = tooled("git");
    const later = join(on.worktree, "node_modules/.bin");
    const env = asMade({ HOME: on.base, PATH: `${later}:${on.repo}/tools:${on.base}/./bin:/usr/bin`, GIT_EXEC_PATH: on.tools });
    expect(await hookEnvironment(on.repo, env)).toEqual({ ...env, PATH: `${on.repo}/node_modules/.bin:${on.repo}/tools:${on.base}/./bin:/usr/bin`, GIT_EXEC_PATH: join(on.repo, "tools") });
    const plain = asMade({ PATH: `${on.repo}/tools:/usr/bin` });
    expect(await hookEnvironment(on.repo, plain)).toBe(plain);
  });

  it("is the main checkout's too for a git that runs no hook where the configuration does not read, which starts in `/`", async () => {
    const on = tooled("git");
    writeFileSync(join(on.repo, ".git", "config"), "[broken\n");
    expect(await startWithoutHooks(on.worktree, { limitMs: LIMIT_MS }, { PATH: `${on.tools}:/usr/bin` })).toMatchObject({ cwd: "/", first: ["-C", on.worktree], env: { PATH: `${join(on.repo, "tools")}:/usr/bin` } });
  });

  it("is that of the outermost main checkout where the main checkout stands in a linked worktree itself", () => {
    const on = tooled("git");
    const inner = join(on.worktree, "inner");
    git(on.worktree, "init", "--quiet", inner);
    git(inner, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "one");
    const beside = join(on.base, "beside");
    git(inner, "worktree", "add", "--quiet", "--detach", beside);
    expect(pathAt(on.repo, { PATH: `${beside}/bin:/usr/bin` })).toBe(`${on.repo}/inner/bin:/usr/bin`);
  });
});
