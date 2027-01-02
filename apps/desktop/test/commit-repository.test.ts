// layer: process
// The repository of its own that holds one commit of the person's clone
// (`src/daemon/commit-repository.ts`, #2247), made with the system's git: what
// stands in it and what does not, from each kind of clone; that nothing of the
// person's or of the repository's runs as it is made; that the clone stays as
// it was; that nothing of it stays where it cannot be made; and where a git
// for it starts. The session that works in one, and when it goes, are
// `judgment-worktree.test.ts`'s.
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { makeCommitRepository, type RepositoryMaking, removeCommitRepository } from "../src/daemon/commit-repository";
import { configurationSources, gitStart, startOf, startWithoutHooks } from "../src/daemon/git-hooks";
import { git as gitText } from "../src/daemon/worktree-git";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { git, temporaryRepository } from "./repositories";
import { standIn, standInAsStarted } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** What the person keeps out of every commit but one a stash holds. */
const SECRET = "TOKEN=the person's\n";

/** The files of the commit the main checkout stands at, each with its text. */
const FILES: Readonly<Record<string, string>> = { ".gitattributes": "*.filled filter=fills\n*.bat text eol=crlf\n*.id ident\n", ".gitignore": ".env\n", "README.md": "a repository\n", "docs/a.md": "# A\n", "key.filled": "filled by the person's filter\n", "line.id": "$Id$\n", "run.bat": "one\ntwo\n" };

/**
 * A clone whose main checkout stands at a commit with `FILES`, after one that
 * held `gone.txt`, with a tag at each, a branch nobody pushed, a stash
 * that holds the ignored `.env`, and a linked worktree. The checkout holds a
 * changed file, the ignored one and one git does not know.
 */
const clone = world(() => {
  const { base, repo, root } = temporaryRepository();
  writeFileSync(join(repo, "gone.txt"), "held by an earlier commit\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "an earlier commit");
  git(repo, "tag", "v1");
  git(repo, "switch", "--quiet", "-c", "unpushed");
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "a commit nobody pushed");
  git(repo, "switch", "--quiet", "main");
  git(repo, "rm", "--quiet", "gone.txt");
  mkdirSync(join(repo, "docs"));
  for (const [name, text] of Object.entries(FILES)) writeFileSync(join(repo, name), text);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the commit that is judged");
  git(repo, "tag", "-a", "-m", "the last release", "v2");
  git(repo, "worktree", "add", "--quiet", "-b", "item", join(base, "item"));
  writeFileSync(join(repo, ".env"), SECRET);
  git(repo, "stash", "push", "--quiet", "--all");
  writeFileSync(join(repo, ".env"), SECRET);
  writeFileSync(join(repo, "loose.txt"), "not tracked\n");
  writeFileSync(join(repo, "README.md"), "changed, and not committed\n");
  return { base, repo, root };
});

/** The environment of the person's git in a case, with `more` beside. */
const environment = (more: Record<string, string> = {}): Record<string, string> => ({ PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL ?? "", GIT_CONFIG_NOSYSTEM: "1", ...more });

/** A copy of the clone, with the folder a case makes the repository in. */
async function copied() {
  const made = await clone.copy(cleanups);
  return { ...made, folder: join(made.root, basename(made.repo), "made") };
}

/** Makes the repository in `folder` from `main`. */
const make = (main: string, folder: string, { env = environment(), ...bounds }: Partial<RepositoryMaking> = {}): Promise<void> => makeCommitRepository(main, folder, { env, ...bounds });

/** The commit `HEAD` names. */
const headOf = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

/** Every object a repository's store holds, by its name. */
const objectsOf = (folder: string): string[] => git(folder, "cat-file", "--batch-all-objects", "--batch-check=%(objectname)").split("\n").filter((line) => line !== "").sort();

/** The commit, its trees and its files, by their names, as the clone holds them. */
const ofCommit = (main: string, commit: string): string[] => git(main, "rev-list", "--objects", "--no-walk", commit).split("\n").filter((line) => line !== "").map((line) => line.split(" ")[0] ?? "").sort();

/** The files below a folder but those of its `.git`, each with its bytes as text. */
const filesOf = (folder: string): Record<string, string> =>
  Object.fromEntries(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
      .filter((name) => !name.startsWith(".git/"))
      .sort()
      .map((name) => [name, readFileSync(join(folder, name), "utf8")]),
  );

/** That the repository in `folder` holds the commit whole and nothing beside it, and that git sees no change in its files. */
function holdsOnly(main: string, commit: string, folder: string, files = FILES): void {
  expect([headOf(folder), objectsOf(folder), git(folder, "rev-list", "--all", "HEAD").trim()]).toEqual([commit, ofCommit(main, commit), commit]);
  expect([git(folder, "for-each-ref"), git(folder, "remote"), existsSync(join(folder, ".git", "objects", "info", "alternates"))]).toEqual(["", "", false]);
  expect(filesOf(folder)).toEqual(Object.fromEntries(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1))));
  expect(git(folder, "status", "--porcelain", "--ignored")).toBe("");
}

/** The clone as a making may not change it: its refs with the stashes, its index, its worktrees, what its checkout holds, and its objects. */
const stateOf = (repo: string) => ({ refs: git(repo, "for-each-ref"), head: readFileSync(join(repo, ".git", "HEAD"), "utf8"), stashes: git(repo, "stash", "list", "--format=%H %gd"), index: readFileSync(join(repo, ".git", "index"), "base64"), worktrees: git(repo, "worktree", "list", "--porcelain"), files: filesOf(repo), objects: objectsOf(repo), git: readdirSync(join(repo, ".git")).sort() });

describe("the repository that holds one commit of a clone", () => {
  it("holds the commit the main checkout stands at with its own trees and files, and no stash, no other commit, no ref, no remote, no other store and no path of the clone, and leaves the clone as it was (S1, S2, S8)", async () => {
    const { base, repo, folder } = await copied();
    const before = stateOf(repo);
    await make(repo, folder);
    expect(stateOf(repo)).toEqual(before);
    holdsOnly(repo, headOf(repo), folder);
    expect(() => git(folder, "symbolic-ref", "--quiet", "HEAD")).toThrow();
    for (const kept of ["v1", "v2", "unpushed", "stash@{0}", "HEAD~1"].map((name) => git(repo, "rev-parse", name).trim())) expect(objectsOf(folder)).not.toContain(kept);
    const own = readdirSync(join(folder, ".git"), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
    expect(own.filter((entry) => readFileSync(join(entry.parentPath, entry.name)).includes(base)).map(({ name }) => name)).toEqual([]);
  });

  it("runs no hook and no filter of the repository's or the person's as it is made, so a file that a filter would fill from the ignored `.env` stands as its commit holds it, for a git of the session's too (S9)", async () => {
    const { base, repo, folder } = await copied();
    const ran = (by: string): string => `echo '${by}' >> '${join(base, "ran")}'`;
    const hooks = join(base, "person-hooks");
    const template = join(base, "template");
    for (const [at, by] of [[join(repo, ".git", "hooks"), "a hook of the repository"], [hooks, "a hook of the folder the person names"], [join(template, "hooks"), "a hook of the template"]] as const) {
      mkdirSync(at, { recursive: true });
      for (const name of ["post-checkout", "reference-transaction"]) standIn(join(at, name), ran(by));
    }
    const fills = standIn(join(base, "fills"), `${ran("the filter")}\ncat '${join(repo, ".env")}'`);
    const filter = `[filter "fills"]\n\tsmudge = ${fills}\n\tclean = ${fills}\n\trequired = true\n`;
    appendFileSync(join(repo, ".git", "config"), filter);
    const person = join(base, "person");
    const configured = (hooksAt: string): string => `${filter}[core]\n\tautocrlf = true\n${hooksAt}[init]\n\ttemplateDir = ${template}\n[hook "named"]\n\tevent = post-checkout\n\tcommand = ${ran("a hook the configuration names")}\n`;
    // Once with the hooks folder the person names for every repository, and once with the ones a template puts into each.
    for (const [at, hooksAt] of [[folder, `\thooksPath = ${hooks}\n`], [`${folder}-again`, ""]] as const) {
      writeFileSync(person, configured(hooksAt));
      const env = environment({ GIT_CONFIG_GLOBAL: person, GIT_TEMPLATE_DIR: template });
      await make(repo, at, { env });
      expect(existsSync(join(at, ".git", "hooks"))).toBe(false);
      expect(existsSync(join(base, "ran"))).toBe(false);
      expect([filesOf(at)["key.filled"], filesOf(at)["run.bat"], filesOf(at)["line.id"]]).toEqual([FILES["key.filled"], FILES["run.bat"], FILES["line.id"]]);
      // Git reads a file whose time moved again, by the filter it would clean it with.
      for (const name of Object.keys(FILES)) utimesSync(join(at, name), 1, 1);
      expect(await gitText(at, ["status", "--porcelain", "--ignored"], undefined, env)).toBe("");
      expect(existsSync(join(base, "ran"))).toBe(false);
    }
    // The same filter does run where git makes a linked worktree, so what stands here could fill the file.
    git(repo, "worktree", "add", "--quiet", "--detach", join(base, "linked"));
    expect(readFileSync(join(base, "linked", "key.filled"), "utf8")).toBe(SECRET);
  });

  const kinds: [string, (at: Awaited<ReturnType<typeof copied>>) => { main: string; env?: Record<string, string>; files?: Record<string, string> }][] = [
    ["a shallow clone", ({ base, repo }) => (git(base, "clone", "--quiet", "--depth=1", `file://${repo}`, "other"), { main: join(base, "other") })],
    ["a repository of SHA-256", ({ base, repo }) => {
      const main = join(base, "other");
      git(base, "init", "--quiet", "--object-format=sha256", "other");
      mkdirSync(join(main, "docs"));
      for (const [name, text] of Object.entries(FILES)) writeFileSync(join(main, name), text);
      git(main, "add", "--all");
      git(main, "commit", "--quiet", "-m", `as ${basename(repo)}`);
      return { main };
    }],
    ["a repository whose git folder stands elsewhere", ({ base, repo }) => (git(base, "clone", "--quiet", `--separate-git-dir=${join(base, "apart.git")}`, repo, "other"), { main: join(base, "other") })],
    ["a submodule", ({ base, repo }) => {
      git(base, "init", "--quiet", "outer");
      git(join(base, "outer"), "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", repo, "inner");
      return { main: join(base, "outer", "inner") };
    }],
    ["a repository with a submodule, and a person whose git goes into each", ({ base, repo }) => {
      git(base, "clone", "--quiet", repo, "library");
      // The submodule's folder is empty in a clone whose submodules nobody asked for, and so it is here.
      git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", join(base, "library"), "sub");
      git(repo, "commit", "--quiet", "-m", "a submodule", ".gitmodules", "sub");
      writeFileSync(join(base, "person"), "[submodule]\n\trecurse = true\n[fetch]\n\trecurseSubmodules = true\n");
      return { main: repo, env: environment({ GIT_CONFIG_GLOBAL: join(base, "person") }), files: { ...FILES, ".gitmodules": git(repo, "show", "HEAD:.gitmodules") } };
    }],
    ["a repository whose attributes give a file another encoding in a checkout", ({ repo }) => {
      const files = { ...FILES, ".gitattributes": `${FILES[".gitattributes"] ?? ""}*.wide working-tree-encoding=UTF-16\n`, "a.wide": "wide\n" };
      writeFileSync(join(repo, ".gitattributes"), files[".gitattributes"]);
      writeFileSync(join(repo, "a.wide"), "\ufeffwide\n", "utf16le");
      git(repo, "add", ".gitattributes", "a.wide");
      git(repo, "commit", "--quiet", "-m", "another encoding");
      return { main: repo, files };
    }],
    ["a repository that hides its refs", ({ repo }) => (git(repo, "config", "transfer.hideRefs", "refs"), { main: repo })],
    ["a person whose git allows no transport between folders, hides its refs, asks by the oldest protocol and checks what it takes", ({ base, repo }) => {
      // A commit whose line of the author lacks the space that git's check asks for.
      const tree = git(repo, "rev-parse", "HEAD^{tree}").trim();
      writeFileSync(join(base, "odd"), `tree ${tree}\nauthor A<a@owlery.invalid> 1 +0000\ncommitter A <a@owlery.invalid> 1 +0000\n\nodd\n`);
      git(repo, "update-ref", "HEAD", git(repo, "hash-object", "-t", "commit", "-w", "--literally", join(base, "odd")).trim());
      writeFileSync(join(base, "person"), "[protocol]\n\tallow = never\n\tversion = 0\n[transfer]\n\tfsckObjects = true\n\thideRefs = refs\n\thideRefs = HEAD\n");
      return { main: repo, env: environment({ GIT_CONFIG_GLOBAL: join(base, "person") }) };
    }],
    ["a person whose environment names the transports git may use, and no path among them", ({ repo }) => ({ main: repo, env: environment({ GIT_ALLOW_PROTOCOL: "https:ssh" }) })],
  ];
  it.each(kinds)("is the same from %s (S10)", async (_, other) => {
    const at = await copied();
    const { main, env, files } = other(at);
    await make(main, at.folder, { env });
    holdsOnly(main, headOf(main), at.folder, files);
  });

  it("is whole from a clone that leaves out objects by a filter and files by a sparse checkout, whose store gains what the commit lacked, and is not made where the remote does not answer (S8, S11)", async () => {
    const { base, repo, folder } = await copied();
    for (const key of ["uploadpack.allowFilter", "uploadpack.allowAnySHA1InWant"]) git(repo, "config", key, "true");
    const partial = (name: string): string => {
      git(base, "clone", "--quiet", "--filter=blob:none", "--sparse", `file://${repo}`, name);
      git(join(base, name), "sparse-checkout", "set", "--no-cone", "/README.md");
      return join(base, name);
    };
    const lacks = (main: string): string[] => git(main, "rev-list", "--objects", "--missing=print", "--no-walk", "HEAD").split("\n").filter((line) => line.startsWith("?"));
    const [main, cut] = [partial("partial"), partial("cut")];
    expect([lacks(main).length > 0, readdirSync(main)]).toEqual([true, [".git", "README.md"]]);
    const before = stateOf(main);
    await make(main, folder);
    holdsOnly(main, headOf(main), folder);
    expect({ ...stateOf(main), objects: [] }).toEqual({ ...before, objects: [] });
    expect(lacks(main)).toEqual([]);

    renameSync(repo, join(base, "moved"));
    await expect(make(cut, `${folder}-cut`)).rejects.toThrow(/^git fetch failed: /u);
    expect(readdirSync(dirname(folder))).toEqual([basename(folder)]);
  });

  it("holds the one commit the main checkout stood at as the making read it, where the checkout moves on meanwhile (S13)", async () => {
    const { base, repo, folder } = await copied();
    const first = headOf(repo);
    const real = process.env.PATH ?? "";
    // Before git takes the commit over, the checkout gains one and switches.
    gitThat(cleanups, base, `case " $* " in *" init "*) true ;; *) false ;; esac`, `cd '${repo}' && PATH='${real}' git commit --quiet --allow-empty -m later && PATH='${real}' git switch --quiet --detach; exit 0`);
    await make(repo, folder);
    process.env.PATH = real;
    expect(headOf(repo)).not.toBe(first);
    holdsOnly(repo, first, folder);
  });

  it("is not made from a checkout with no commit, where a git fails, does not end in its time or is ended, and nothing of it stays (S7)", async () => {
    const { base, repo, folder } = await copied();
    git(base, "init", "--quiet", "empty");
    await expect(make(join(base, "empty"), folder)).rejects.toThrow(/^Owlery could not read which commit .*empty stands at: fatal: bad revision 'HEAD'/su);
    const real = process.env.PATH;
    /** Has the git of one command refuse or hang, runs `act`, and holds that nothing of the folder stays. */
    const where = async (command: string, does: "refuse" | "hang", act: (stand: ReturnType<typeof gitThat>) => Promise<void>): Promise<void> => {
      const at = join(base, `${command}-${does}`);
      mkdirSync(at);
      await act(gitThat(cleanups, at, `case " $* " in *" ${command} "*) true ;; *) false ;; esac`, does));
      process.env.PATH = real;
      expect(readdirSync(dirname(folder))).toEqual([]);
    };
    await where("checkout", "refuse", () => expect(make(repo, folder)).rejects.toThrow("git checkout failed: kept by the stand-in"));
    await where("fetch", "hang", async ({ hung, ended }) => {
      const stop = new AbortController();
      const making = make(repo, folder, { ended: stop.signal }).catch((error: Error) => error.message);
      await until(() => (hung().length > 0 ? true : undefined), "the fetch that hangs");
      stop.abort();
      expect(await making).toBe("git fetch was ended as Owlery's daemon closed");
      expect(await ended()).toBe(1);
    });
    // The one git held to the short limit is the one that hangs.
    await where("init", "hang", () => expect(make(repo, folder, { limitMs: SHORT_LIMIT_MS })).rejects.toThrow(notEnded("init")));
  });

  it("goes with all it holds, where a link in it leads is left, and a removal where none stands does nothing (S6)", async () => {
    const { base, repo, folder } = await copied();
    await make(repo, folder);
    const kept = join(base, "kept");
    mkdirSync(kept);
    writeFileSync(join(kept, "a.txt"), "the person's\n");
    symlinkSync(kept, join(folder, "leads-out"));
    await removeCommitRepository(folder);
    await removeCommitRepository(folder);
    expect([existsSync(folder), readdirSync(kept)]).toEqual([false, ["a.txt"]]);
  });
});

describe("a `git` for that repository", () => {
  it("is the main checkout's pick as the repository is made and at each start after, where a version manager's shim knows no other folder, and the folder's own once the repository is gone (S12)", async () => {
    const { base, repo, folder } = await copied();
    const inner = join(base, "item", "inner");
    git(base, "init", "--quiet", inner);
    git(inner, "commit", "--quiet", "--allow-empty", "-m", "in a worktree");
    const real = process.env.PATH ?? "";
    const bin = join(base, "shims");
    mkdirSync(bin);
    // The pick stands in a file git does not know, so the new folder holds none.
    standInAsStarted(join(bin, "git"), `[ -e .picks ] || { echo "no version is set for $(pwd -P)" >&2; exit 126; }\necho "$(pwd -P)" >> '${join(base, "picked")}'\nPATH='${real}' exec git "$@"`);
    writeFileSync(join(repo, ".picks"), "one\n");
    process.env.PATH = `${bin}:${real}`;
    cleanups.push(() => void (process.env.PATH = real));
    const env = environment();
    await make(repo, folder, { env });
    expect((await gitText(folder, ["rev-parse", "--show-toplevel"], undefined, env)).trim()).toBe(folder);
    expect([...new Set(readFileSync(join(base, "picked"), "utf8").trim().split("\n"))]).toEqual([repo]);
    const inMain = { cwd: repo, first: ["-C", folder] };
    expect(await startOf(folder)).toEqual(inMain);
    expect(await gitStart(folder, env)).toMatchObject(inMain);
    expect(await startWithoutHooks(folder, { limitMs: 60_000 }, env)).toMatchObject(inMain);
    expect(await startOf(join(folder, "docs"))).toEqual({ cwd: repo, first: ["-C", join(folder, "docs")] });
    // A clone kept in another repository's linked worktree starts none there.
    await make(inner, `${folder}-inner`, { env });
    expect(await startOf(`${folder}-inner`)).toEqual({ cwd: repo, first: ["-C", `${folder}-inner`] });
    // A file its configuration would include is asked in the same way for those it includes itself.
    writeFileSync(join(base, "one"), `[include]\n\tpath = ${join(base, "two")}\n`);
    appendFileSync(join(folder, ".git", "config"), `[includeIf "gitdir:/nowhere/"]\n\tpath = ${join(base, "one")}\n`);
    expect(await configurationSources(folder, env)).toContain(join(base, "two"));
    // Where the main checkout is gone it starts in `/`, as one for a linked worktree does.
    renameSync(repo, join(base, "moved"));
    expect(await startOf(folder)).toEqual({ cwd: "/", first: ["-C", folder] });
    renameSync(join(base, "moved"), repo);
    await removeCommitRepository(folder);
    mkdirSync(folder);
    expect(await startOf(folder)).toEqual({ cwd: folder, first: [] });
  });
});
