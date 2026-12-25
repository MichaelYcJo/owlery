// layer: process
// Which paths a new worktree gets (`src/daemon/included-paths.ts`): what the
// repository's patterns name and git ignores, and what each line of the
// person's adds to it or keeps out of it (#2033). Each case reads the paths
// of a copy of one repository with git and copies none. The copy of them is
// `worktree-setup.test.ts`'s, the ready worktree's reading of them
// `ready-worktree-person.test.ts`'s, and a work item made from them
// `daemon-person-setup.test.ts`'s.
import { chmodSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { includedPaths } from "../src/daemon/included-paths";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

// Too many open files, which a case cannot bring about without failing the cases beside it, is swapped in; every other reading of a folder reads it.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs/promises")>();
  return { ...actual, readdir: vi.fn(actual.readdir) };
});

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Names written with a letter and its marks as several characters, as an older macOS and some programs write them. */
const SECRET_NFD = "비밀.env".normalize("NFD");

/**
 * A repository that ignores `config/`, `odd/` and `clones/` whole, `*.log`
 * anywhere, all of `keep/` but one file and one folder of `part/` and of
 * `loose/`, and holds files in each; of `part/` git tracks one file and of
 * `loose/` none.
 */
const project = world(() => {
  const made = temporaryRepository();
  const write = (path: string, text = `${path}\n`): void => {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  };
  write(".gitignore", "/config/\n/odd/\n/clones/\n*.log\n/keep/*\n!/keep/k.txt\nsub/\n");
  write("part/tracked.txt");
  git(made.repo, "add", ".");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  for (const path of ["config/dev.env", "config/prod.env", "config/deep/a.txt", "config/deep/b.txt", "app.log", "seen.txt", "keep/j.txt", "keep/k.txt", "plain/seen.txt"]) write(path);
  for (const folder of ["part", "loose"]) for (const name of ["a.log", "seen.txt", "sub/x.txt"]) write(`${folder}/${name}`);
  for (const name of [SECRET_NFD, "#hash", "!bang", ":colon", "plain"]) write(`odd/${name}`);
  git(made.repo, "init", "--quiet", "clones/one");
  for (const name of ["secret.env", "other.txt"]) write(`clones/one/${name}`);
  return { base: made.base, repo: made.repo };
});

/** A copy of the repository whose `.worktreeinclude` holds `patterns`, or does not stand for null. */
async function repositoryWith(patterns: string | null): Promise<{ base: string; repo: string }> {
  const made = await project.copy(cleanups);
  if (patterns !== null) writeFileSync(join(made.repo, ".worktreeinclude"), patterns);
  return made;
}

/** The paths of a repository with these patterns and these of the person's, or a throw where git failed. */
async function pathsOf(patterns: string | null, own: string | null): Promise<string[]> {
  const { paths, failure } = await includedPaths((await repositoryWith(patterns)).repo, own);
  if (failure !== null) throw new Error(failure);
  return paths;
}

const DEEP = "config/deep/";
const REST = [DEEP, "config/dev.env"];

describe("includedPaths", () => {
  it.each<[string, string | null, string, string[]]>([
    ["a file in a folder the repository names whole, which is then given by its other parts (S1)", "config/\n", "!config/prod.env\n", REST],
    ["a file two folders down, with the folder above it given by its parts and nothing else cut", "config/\n", "!config/deep/a.txt\n", ["config/deep/b.txt", "config/dev.env", "config/prod.env"]],
    ["a file the repository names by itself (S2)", "config/prod.env\n", "!config/prod.env\n", []],
    ["a file a pattern of the repository's names, and not the others it names (S2)", "*.env\n", "!config/prod.env\n", ["config/dev.env", `odd/${SECRET_NFD.normalize("NFC")}`]],
    ["a file in a folder of the person's own (S3)", null, "config/\n!config/prod.env\n", REST],
    ["a folder the repository names (S4)", "config/\napp.log\n", "!config/\n", ["app.log"]],
    ["a folder above a file the repository names (S4)", "config/prod.env\n", "!config/\n", []],
    ["a folder above files a pattern of the repository's names (S4)", "config/*.env\napp.log\n", "!config\n", ["app.log"]],
    ["all but what a later line takes in again (S5)", "config/\n", "!config/\nconfig/dev.env\n", ["config/dev.env"]],
    ["nothing a later line takes in again, a folder by the folder's own line (S5)", "config/\n", "!config/dev.env\n# a comment, and an empty line\n\nconfig/dev.env\n", ["config/deep/", "config/dev.env", "config/prod.env"]],
    ["nothing below a folder a later line takes in whole (S5)", null, "!config/dev.env\nconfig/\n", ["config/"]],
    ["what a line leaves out after one that takes it in (S5)", null, "config/dev.env\n!config/dev.env\n", []],
    ["nothing where the line matches nothing, or nothing that is copied (S6)", "config/\n", "!nothing\n!app.log\n!\n! \r\n", ["config/"]],
    ["what a pattern of a folder's content matches, down to nothing of the folder", "config/\napp.log\n", "!config/*\n", ["app.log"]],
    ["the names of one character only, and not a longer one", "config/deep/\n", "!config/deep/?\n", [DEEP]],
    ["a decomposed Korean name by a composed line (S7)", "odd/\n", "!비밀.env\n", ["odd/!bang", "odd/#hash", "odd/:colon", "odd/plain"]],
    ["a decomposed Korean name by a decomposed line (S7)", "odd/\n", `!${SECRET_NFD}\n`, ["odd/!bang", "odd/#hash", "odd/:colon", "odd/plain"]],
    ["names that open with a character of git's syntax (S7)", "odd/\n", `!#hash\n!!bang\n!:colon\n!${SECRET_NFD}\n`, ["odd/plain"]],
    ["a file in a clone of another repository, whose own git data is still copied (S7)", "clones/\n", "!secret.env\n", ["clones/one/.git/", "clones/one/other.txt"]],
    ["what the first line names behind the mark an editor writes at a file's start", "config/\n", "﻿!config/prod.env\r\n!config/deep/\r\n", ["config/dev.env"]],
    ["a file of a folder git ignores in part (S12)", "part/\n", "!*.log\n", ["part/sub/"]],
  ])("leaves out %s", async (_, patterns, own, expected) => {
    expect(await pathsOf(patterns, own)).toEqual(expected);
  });

  it.each([
    ["part/", "one that holds a tracked file", ["part/a.log", "part/sub/"]],
    ["loose/", "one git tracks nothing of", ["loose/a.log", "loose/sub/"]],
    ["keep/", "one whose content git ignores but for one file", ["keep/j.txt"]],
    ["plain/", "one git ignores nothing of", []],
  ])("gives of the named folder %s, %s, what git ignores in it and nothing else, whichever text names it (S12, S13)", async (folder, _, expected) => {
    expect([await pathsOf(`${folder}\n`, null), await pathsOf(null, `${folder}\n`)]).toEqual([expected, expected]);
  });

  it("gives a folder that is copied whole as one path, whatever else names a path in it (S11)", async () => {
    expect([await pathsOf("config/\n", "config/dev.env\n"), await pathsOf("config/dev.env\n", "config/\n")]).toEqual([["config/"], ["config/"]]);
    // Git's listing names a folder all of whose files match beside those files.
    expect(await pathsOf("config/deep/*.txt\n", null)).toEqual([DEEP]);
  });

  it("gives a folder of ignored paths alone, which git ignores by them and not itself, by those paths", async () => {
    const { repo } = await repositoryWith("logs/\n*.log\n");
    mkdirSync(join(repo, "logs"));
    for (const name of ["a.log", "b.log"]) writeFileSync(join(repo, "logs", name), "x\n");
    expect((await includedPaths(repo)).paths).toEqual(["app.log", "logs/a.log", "logs/b.log", "loose/a.log", "part/a.log"]);
  });

  it("counts case in a line that leaves out as git counts it in the repository, and reads no exclude file of the person's account for what the line means (S7)", async () => {
    const { base, repo } = await repositoryWith("config/\n");
    const lines = "!CONFIG/Prod.env\n";
    const read = async (ignoresCase: string) => {
      git(repo, "config", "core.ignorecase", ignoresCase);
      return (await includedPaths(repo, lines)).paths;
    };
    expect([await read("true"), await read("false")]).toEqual([REST, ["config/"]]);
    // The account's file ignores a file of the folder, and takes back the one that is left out.
    const home = join(base, "home");
    mkdirSync(home);
    writeFileSync(join(home, "excludes"), "dev.env\n!config/prod.env\n");
    writeFileSync(join(home, ".gitconfig"), `[core]\n\texcludesFile = ${join(home, "excludes")}\n`);
    vi.stubEnv("GIT_CONFIG_GLOBAL", join(home, ".gitconfig"));
    cleanups.push(() => void vi.unstubAllEnvs());
    expect(await read("true")).toEqual(REST);
  });

  /** Has the case's git fail where the shell test `when` holds of its arguments, after it printed `printed`. */
  function gitFailing(base: string, when: string, printed = ""): void {
    const bin = join(base, "failing");
    mkdirSync(bin, { recursive: true });
    const path = process.env.PATH ?? "";
    standIn(join(bin, "git"), `if ${when}; then printf '${printed}'; echo "fatal: no answer here" >&2; exit 128; fi\nPATH='${path}' exec git "$@"`);
    vi.stubEnv("PATH", `${bin}:${path}`);
    cleanups.push(() => void vi.unstubAllEnvs());
  }

  it.each([
    ["the listing of what it ignores", `case "$*" in *--exclude-standard*) true ;; *) false ;; esac`],
    ["the question of which folders it ignores", `[ "$1" = check-ignore ]`],
    ["the repository's patterns", `case "$*" in *--exclude-from=*.worktreeinclude*) true ;; *) false ;; esac`],
    ["the lines that add", `case "$*" in *--exclude-from=*owlery-patterns-*) true ;; *) false ;; esac`],
    ["the repository a line that leaves out is asked in", `[ "$1" = init ]`],
    ["whether case counts", `[ "$1" = config ]`],
    ["the lines that leave out", `case "$*" in *core.excludesFile=*) true ;; *) false ;; esac`],
  ])("gives no path and says why where git fails at %s (S10)", async (_, when) => {
    const { base, repo } = await repositoryWith("config/\n");
    // It fails once it has named one of the two paths it was to name.
    gitFailing(base, when, "./config/prod.env\\0");
    expect(await includedPaths(repo, "app.log\n!config/prod.env\n!config/dev.env\n")).toEqual({ paths: [], failure: "fatal: no answer here" });
  });

  it("gives no path where a folder cannot be read for a cause that could pass before the copy, and as it is where no copy could read it either (S10)", async () => {
    const { repo } = await repositoryWith("config/\n");
    const own = "!config/prod.env\n";
    vi.mocked(readdir).mockImplementationOnce(() => Promise.reject(Object.assign(new Error("EMFILE: too many open files, scandir"), { code: "EMFILE" })));
    expect(await includedPaths(repo, own)).toEqual({ paths: [], failure: "EMFILE: too many open files, scandir" });
    chmodSync(join(repo, "config", "deep"), 0o000);
    cleanups.push(() => chmodSync(join(repo, "config", "deep"), 0o700));
    expect((await includedPaths(repo, own)).paths).toEqual(REST);
    chmodSync(join(repo, "config"), 0o000);
    cleanups.push(() => chmodSync(join(repo, "config"), 0o700));
    expect((await includedPaths(repo, own)).paths).toEqual(["config/"]);
  });

  it("writes nothing in the repository and leaves nothing of the person's patterns outside it", async () => {
    const { base, repo } = await repositoryWith("config/\n");
    const before = git(repo, "status", "--porcelain", "--ignored");
    vi.stubEnv("TMPDIR", base);
    cleanups.push(() => void vi.unstubAllEnvs());
    expect(tmpdir()).toBe(base);
    const stood = readdirSync(base);
    await includedPaths(repo, "app.log\n!config/prod.env\n");
    rmSync(join(repo, ".worktreeinclude"));
    await includedPaths(repo, null);
    writeFileSync(join(repo, ".worktreeinclude"), "config/\n");
    expect([git(repo, "status", "--porcelain", "--ignored"), readdirSync(base)]).toEqual([before, stood]);
  });
});
