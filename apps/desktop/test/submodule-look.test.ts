// layer: process
// What changed inside a submodule, read with a git that runs nothing the
// submodule's configuration names (`src/daemon/submodule-look.ts`): the paths
// a look gives under each setting that hides them, the settings of the
// submodule's it compares by, the file only the submodule's own filter could
// compare, a submodule it cannot read, and what a look leaves. What a delete
// names of it is `submodule-loss.test.ts`'s. Each case runs git in temporary
// repositories.
import { appendFileSync, chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lookInside } from "../src/daemon/submodule-look";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { SETTINGS, hide } from "./submodule-pointer-cases";
import { SUB, adds, commits, gitDirectory, library, plants, put } from "./submodule-worktrees";

const cleanups: (() => unknown)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A repository with the submodule `sub`, clean, and the submodule's folder. */
function world(files?: Record<string, string>, ...options: string[]) {
  const { base, repo, remove } = temporaryRepository();
  cleanups.push(remove);
  adds(repo, library(cleanups, files), SUB, ...options);
  return { base, repo, sub: join(repo, SUB) };
}
const CLEAN = { path: SUB, changes: [], unread: [] };

/** Sets a variable of the case's process until its end. */
function sets(name: string, value: string): void {
  const before = process.env[name];
  process.env[name] = value;
  cleanups.push(() => {
    if (before === undefined) delete process.env[name];
    else process.env[name] = before;
  });
}

/** Has the person's own configuration of git hold the lines beside what the suite's holds. */
function persons(base: string, lines: string): void {
  const before = process.env.GIT_CONFIG_GLOBAL;
  const file = join(base, "persons-gitconfig");
  writeFileSync(file, `${before === undefined ? "" : `[include]\n\tpath = ${before}\n`}${lines}`);
  sets("GIT_CONFIG_GLOBAL", file);
}

describe("a look inside a submodule whose configuration names programs", () => {
  it.each(SETTINGS)("gives each file that changed, is new, is gone or is staged there, by its path from the worktree's top, and none once it is clean, and runs none of them, under %s (L1, L2)", async (setting) => {
    const { repo, sub } = world({ "gone.txt": "gone\n", "staged.txt": "staged\n", "bäd name.txt": "x\n" });
    hide(repo, setting);
    const ran = plants(cleanups, sub);
    expect(await lookInside(repo)).toEqual([CLEAN]);
    writeFileSync(join(sub, "a.txt"), "changed\n");
    writeFileSync(join(sub, "bäd name.txt"), "changed\n");
    put(sub, "new/deep.txt");
    put(sub, "out/built.txt");
    rmSync(join(sub, "gone.txt"));
    writeFileSync(join(sub, "staged.txt"), "staged again\n");
    put(sub, "entered.txt");
    git(sub, "-c", "core.fsmonitor=false", "add", "staged.txt", "entered.txt");
    ran();
    const [look] = await lookInside(repo);
    expect({ ...look, changes: [...(look?.changes ?? [])].sort((one, other) => (one.path < other.path ? -1 : 1)) }).toEqual({
      path: SUB,
      changes: [
        { path: "sub/a.txt", status: "modified", tracked: true },
        { path: "sub/bäd name.txt", status: "modified", tracked: true },
        { path: "sub/entered.txt", status: "added", tracked: true },
        { path: "sub/gone.txt", status: "deleted", tracked: true },
        { path: "sub/new/deep.txt", status: "added", tracked: false },
        { path: "sub/staged.txt", status: "modified", tracked: true },
      ],
      unread: [],
    });
    // With as many bytes as before, git asks the filter whether the file changed.
    writeFileSync(join(sub, "filtered.txt"), "loud!\n");
    expect((await lookInside(repo))[0]?.unread).toHaveLength(1);
    expect(ran()).toEqual([]);
    git(sub, "status");
    expect(ran()).toEqual(["monitor", "filter", "hook"]);
  });

  it("names a file git compares through a filter that the submodule's configuration alone names as one Owlery could not compare, though it is clean, and compares it where the person's own configuration names the filter (L4)", async () => {
    const { base, repo, sub } = world();
    git(sub, "config", "filter.shout.clean", "tr a-z A-Z");
    commits(sub, "the filter's text");
    git(repo, "add", SUB);
    writeFileSync(join(sub, "filtered.txt"), "Quiet\n");
    // The file's time is the second its index was written in, so git reads its text again.
    for (const file of [join(sub, "filtered.txt"), join(sub, "a.txt")]) utimesSync(file, 1_700_000_000, 1_700_000_000);
    git(sub, "add", "--all");
    commits(sub, "the filter's text again");
    utimesSync(join(gitDirectory(sub), "index"), 1_700_000_000, 1_700_000_000);
    expect(git(sub, "--no-optional-locks", "status", "--porcelain")).toBe("");
    expect(await lookInside(repo)).toEqual([{ path: SUB, changes: [], unread: ["Owlery could not compare sub/filtered.txt: your git configuration names no filter shout, and Owlery runs none that a submodule's configuration names."] }]);
    // A mode that changed is a change whatever the filter gives.
    chmodSync(join(sub, "filtered.txt"), 0o755);
    expect(await lookInside(repo)).toEqual([{ path: SUB, changes: [{ path: "sub/filtered.txt", status: "modified", tracked: true }], unread: [] }]);
    chmodSync(join(sub, "filtered.txt"), 0o644);
    persons(base, '[filter "shout"]\n\tclean = tr a-z A-Z\n');
    expect(await lookInside(repo)).toEqual([CLEAN]);
  });

  it("names a file whose filter no configuration names as changed, as git does, and one as not compared where the submodule's configuration includes a file, which Owlery does not read (L4)", async () => {
    const { repo, sub } = world();
    writeFileSync(join(sub, "filtered.txt"), "loud!\n");
    const changed = [{ path: SUB, changes: [{ path: "sub/filtered.txt", status: "modified", tracked: true }], unread: [] }];
    expect(await lookInside(repo)).toEqual(changed);
    git(sub, "config", "filter.other.clean", "cat");
    expect(await lookInside(repo)).toEqual(changed);
    git(sub, "config", "include.path", "none");
    expect(await lookInside(repo)).toEqual([{ path: SUB, changes: [], unread: [expect.stringContaining("no filter shout,")] }]);
  });
});

describe("the settings of a submodule's own a look compares by (L3)", () => {
  it("are its line endings, its links and its file mode, so a clean submodule that sets them reads as clean", async () => {
    const { repo, sub } = world({ "crlf.txt": "one\ntwo\n" });
    git(sub, "config", "core.autocrlf", "true");
    rmSync(join(sub, "crlf.txt"));
    git(sub, "checkout", "--", "crlf.txt");
    expect(readFileSync(join(sub, "crlf.txt"), "utf8")).toBe("one\r\ntwo\r\n");
    utimesSync(join(sub, "crlf.txt"), 1_000_000_000, 1_000_000_000);
    expect(await lookInside(repo)).toEqual([CLEAN]);
    git(sub, "config", "--unset", "core.autocrlf");
    git(sub, "config", "core.eol", "crlf");
    appendFileSync(join(sub, ".gitattributes"), "crlf.txt text\n");
    symlinkSync("a.txt", join(sub, "link"));
    commits(sub, "a text and a link");
    git(sub, "config", "core.symlinks", "false");
    rmSync(join(sub, "link"));
    git(sub, "checkout", "--", "link");
    expect(lstatSync(join(sub, "link")).isFile()).toBe(true);
    utimesSync(join(sub, "crlf.txt"), 1_100_000_000, 1_100_000_000);
    expect(await lookInside(repo)).toEqual([CLEAN]);
    git(sub, "config", "core.fileMode", "false");
    chmodSync(join(sub, "a.txt"), 0o755);
    expect(await lookInside(repo)).toEqual([CLEAN]);
    git(sub, "config", "core.fileMode", "true");
    expect((await lookInside(repo))[0]?.changes).toEqual([{ path: "sub/a.txt", status: "modified", tracked: true }]);
  });

  // Git sets both by itself where the file system tells no such two names apart, as macOS's does.
  it.runIf(process.platform === "darwin")("are the case and the form of its names, so a file whose name changed in these alone reads as clean", async () => {
    const { repo, sub } = world({ "b\u00e4d.txt": "x\n", "Upper.txt": "x\n" });
    renameSync(join(sub, "b\u00e4d.txt"), join(sub, "ba\u0308d.txt"));
    renameSync(join(sub, "Upper.txt"), join(sub, "upper.txt"));
    expect(git(sub, "status", "--porcelain")).toBe("");
    expect(await lookInside(repo)).toEqual([CLEAN]);
  });

  it("are those its own worktree's configuration holds, so a file that stands outside the patterns of a sparse checkout is compared, as git does", async () => {
    const { repo, sub } = world({ "in/x.txt": "x\n", "other/y.txt": "y\n" });
    git(sub, "sparse-checkout", "set", "in");
    expect(await lookInside(repo)).toEqual([CLEAN]);
    put(sub, "other/y.txt", "changed\n");
    expect((await lookInside(repo))[0]?.changes).toEqual([{ path: "sub/other/y.txt", status: "modified", tracked: true }]);
  });

  it("are the format of its objects and of its refs", async () => {
    const base = temporaryRepository();
    cleanups.push(base.remove);
    const made = (name: string): string => {
      const folder = join(base.base, name);
      execFileSync("git", ["init", "--quiet", "--object-format=sha256", "--ref-format=reftable", "--initial-branch=main", folder]);
      put(folder, "a.txt");
      commits(folder, "first");
      return folder;
    };
    const [lib, repo] = [made("sha-lib"), made("sha-repo")];
    git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", "--ref-format=reftable", lib, SUB);
    expect(readdirSync(gitDirectory(join(repo, SUB)))).toContain("reftable");
    expect(await lookInside(repo)).toEqual([CLEAN]);
    writeFileSync(join(repo, SUB, "a.txt"), "changed\n");
    expect((await lookInside(repo))[0]?.changes).toEqual([{ path: "sub/a.txt", status: "modified", tracked: true }]);
  });
});

/** A worktree with the submodules `sub` and `two`, a file changed in the second. */
function two() {
  const made = world();
  adds(made.repo, library(cleanups), "two");
  writeFileSync(join(made.repo, "two", "a.txt"), "changed\n");
  return { ...made, at: gitDirectory(made.sub), other: { path: "two", changes: [{ path: "two/a.txt", status: "modified", tracked: true }], unread: [] } };
}

describe("a submodule a look cannot read", () => {
  it.each<[string, (made: { sub: string; at: string }) => void, RegExp]>([
    ["whose index is damaged", ({ at }) => writeFileSync(join(at, "index"), "no index"), /index file/u],
    ["whose HEAD names nothing git reads", ({ at }) => writeFileSync(join(at, "HEAD"), "nothing\n"), /not a git repository/u],
    ["whose objects are gone", ({ at }) => { rmSync(join(at, "objects"), { recursive: true }); mkdirSync(join(at, "objects")); }, /bad object HEAD|unable to read|bad tree/u],
    ["whose configuration git cannot parse", ({ at }) => appendFileSync(join(at, "config"), "[core\n"), /bad config/u],
    ["whose configuration is a pipe", ({ at }) => { rmSync(join(at, "config")); execFileSync("mkfifo", [join(at, "config")]); }, /config is no file git writes there/u],
    ["whose git directory is gone", ({ at }) => renameSync(at, `${at}-moved`), /its git directory .* is not there/u],
    ["whose .git names nothing", ({ sub }) => writeFileSync(join(sub, ".git"), "nothing\n"), /its \.git names no git directory/u],
    ["whose refs are kept in a form no git here knows", ({ sub }) => { git(sub, "config", "core.repositoryformatversion", "1"); git(sub, "config", "extensions.refStorage", "files:x"); }, /extensions\.refstorage is one Owlery does not know/u],
  ])("%s is given with why, and the other is still read (L5)", async (_what, breaks, why) => {
    const made = two();
    breaks(made);
    const looks = await lookInside(made.repo);
    expect(looks).toEqual([{ path: SUB, changes: [], unread: [expect.stringMatching(/^Owlery did not look inside sub: .*\.$/u)] }, made.other]);
    expect(looks[0]?.unread[0]).toMatch(why);
    // The words name no folder of Owlery's own.
    expect(looks[0]?.unread[0]).not.toContain("owlery-look-");
  });

  it("is none where the worktree's own index cannot be read: the look throws git's words", async () => {
    const { repo } = world();
    writeFileSync(join(gitDirectory(repo), "index"), "no index");
    await expect(lookInside(repo)).rejects.toThrow(/index file/u);
  });

  it("is none where a link stands in its place, or no `.git` in its folder, and the look can be asked of one folder's alone", async () => {
    const { repo, sub, other } = two();
    expect(await lookInside(repo, "two")).toEqual([other]);
    renameSync(sub, `${repo}-elsewhere`);
    cleanups.push(() => rmSync(`${repo}-elsewhere`, { recursive: true, force: true }));
    symlinkSync(`${repo}-elsewhere`, sub);
    expect(await lookInside(repo)).toEqual([other]);
    expect(git(repo, "status", "--porcelain", "--ignore-submodules=dirty", "--", SUB)).toBe(" T sub\n");
    rmSync(sub);
    put(sub, "notes.txt");
    expect(await lookInside(repo)).toEqual([other]);
  });
});

describe("a submodule inside a submodule", () => {
  it("is read too, in the entry of the one that holds it, and is a change there where its commit moved", async () => {
    const { repo, sub } = world();
    adds(sub, library(cleanups), "in");
    git(repo, "add", SUB);
    writeFileSync(join(sub, "in", "a.txt"), "changed\n");
    const inside = { path: "sub/in/a.txt", status: "modified", tracked: true };
    expect(await lookInside(repo)).toEqual([{ path: SUB, changes: [inside], unread: [] }]);
    git(join(sub, "in"), "commit", "--quiet", "--allow-empty", "-m", "moved");
    expect(await lookInside(repo)).toEqual([{ path: SUB, changes: [{ path: "sub/in", status: "modified", tracked: true }, inside], unread: [] }]);
    writeFileSync(join(gitDirectory(join(sub, "in")), "index"), "no index");
    expect((await lookInside(repo))[0]?.unread).toEqual([expect.stringMatching(/^Owlery did not look inside sub\/in: /u)]);
  });
});

it("leaves the submodule's index, refs and objects as they were and nothing in the temporary folder, and runs no monitor of files the person's own configuration names, whether the look ends or fails (L6)", async () => {
  const { base, repo, sub } = world();
  const at = gitDirectory(sub);
  const own = join(base, "tmp");
  mkdirSync(own);
  sets("TMPDIR", own);
  const watched = join(base, "watched");
  persons(base, `[core]\n\tfsmonitor = ${standIn(join(base, "watch"), `: > '${watched}'\nexit 1`)}\n`);
  // A stale time has a git that may write the index write it.
  utimesSync(join(sub, "a.txt"), 1_000_000_000, 1_000_000_000);
  const left = () => ({ index: readFileSync(join(at, "index")).toString("base64"), files: (readdirSync(at, { recursive: true }) as string[]).sort(), refs: git(sub, "for-each-ref") });
  const before = left();
  expect(await lookInside(repo)).toEqual([CLEAN]);
  expect(left()).toEqual(before);
  expect(readdirSync(own)).toEqual([]);
  writeFileSync(join(at, "HEAD"), "nothing\n");
  expect((await lookInside(repo))[0]?.unread).toHaveLength(1);
  expect(readdirSync(own)).toEqual([]);
  expect(existsSync(watched)).toBe(false);
  git(repo, "status", "--ignore-submodules=all");
  expect(existsSync(watched), "git's own read runs the person's monitor").toBe(true);
});
