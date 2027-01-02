// layer: process
// What a delete names of the submodules that stand in a worktree
// (`src/daemon/submodule-loss.ts`, through `worktree-loss.ts#readLoss`): the
// files and the commits that go with one, one that was deinitialized or whose
// folder is gone, a folder of one that git names no file of, what Owlery
// could not read, and whether git needs the force for it. The removal through
// a daemon is `daemon-submodule-delete.test.ts`'s. Each case runs git in
// temporary repositories.
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readLoss, readLossToRemove, removeWorktree } from "../src/daemon/worktree-loss";
import { losesWork } from "../src/shared/protocol-work-item";
import { branchedWorktree, git } from "./repositories";
import { SETTINGS, type Setting, hide } from "./submodule-pointer-cases";
import { SUB, UNREACHED, adds, addsUnreached, commits, gitDirectory, initializes, library, plants, put } from "./submodule-worktrees";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A work item's worktree of a repository that holds the submodule `sub`, which is made ready in it, clean, with the read of what a delete would lose. */
async function world(options: { files?: Record<string, string>; add?: string[]; ready?: boolean; setting?: Setting; unreached?: (typeof UNREACHED)[number] } = {}) {
  const made = repository();
  const lib = library(cleanups, options.files);
  if (options.unreached === undefined) adds(made.repo, lib, SUB, ...(options.add ?? []));
  else addsUnreached(made.repo, lib, options.unreached);
  if (options.setting !== undefined) hide(made.repo, options.setting);
  commits(made.repo, "the settings");
  const { branch, worktree, baseCommit } = await branchedWorktree({ folder: made.repo, title: "Lose", root: made.root });
  const at = (started: string | null) => [made.repo, branch, worktree, null, [], started] as const;
  if (options.ready !== false) initializes(worktree);
  return { ...made, lib, branch, worktree, sub: join(worktree, SUB), read: (started: string | null = baseCommit) => readLoss(...at(started)), toRemove: () => readLossToRemove(...at(baseCommit)) };
}
const short = (folder: string, commit: string): string => git(folder, "rev-parse", "--short", commit).trim();
const LOST = { commits: [], commitCount: 0, uncommitted: [], uncommittedCount: 0, untracked: [], untrackedCount: 0, ignored: [], ignoredCount: 0 };
/** Commits a change inside a submodule's folder. */
const commit = (folder: string, subject: string): string => {
  writeFileSync(join(folder, "a.txt"), `${subject}\n`);
  return commits(folder, subject);
};

describe("the files that go with a submodule", () => {
  it.each(SETTINGS)("are named by kind under its path, whatever hides them, and run nothing its configuration names, under %s (D1)", async (setting) => {
    const { sub, read, toRemove } = await world({ setting });
    const clean = await toRemove();
    expect(clean).toMatchObject({ forced: true, loss: { ...LOST, submodules: [SUB], submoduleCount: 1 } });
    expect(losesWork(clean.loss)).toBe(false);
    const ran = plants(cleanups, sub);
    writeFileSync(join(sub, "a.txt"), "changed\n");
    put(sub, "new/deep.txt");
    put(sub, "out/built.txt");
    const loss = await read();
    expect(ran()).toEqual([]);
    expect(loss).toMatchObject({ uncommitted: ["sub/a.txt"], uncommittedCount: 1, untracked: ["sub/new/deep.txt"], untrackedCount: 1, ignored: ["sub/out/"], ignoredCount: 1, submodules: [SUB] });
    expect(loss.stamp).not.toBe(clean.loss.stamp);
    // An ignored file alone needs no force, and is another loss than none.
    git(sub, "-c", "core.fsmonitor=false", "checkout", "--", "a.txt");
    rmSync(join(sub, "new"), { recursive: true });
    const ignored = await read();
    expect([losesWork(ignored), ignored.ignored, ignored.stamp === clean.loss.stamp]).toEqual([false, ["sub/out/"], false]);
  });

  it("hold one the submodule's index has git pass over, and neither a removal git refuses nor one by force runs anything its configuration names", async () => {
    const { repo, sub, worktree, toRemove } = await world();
    const ran = plants(cleanups, sub);
    git(sub, "-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "update-index", "--assume-unchanged", "a.txt");
    git(sub, "-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "update-index", "--skip-worktree", ".gitignore");
    writeFileSync(join(sub, "a.txt"), "a person's\n");
    writeFileSync(join(sub, ".gitignore"), "out/\nmore/\n");
    ran();
    const { loss, forced } = await toRemove();
    expect([loss.uncommitted, loss.untracked, forced]).toEqual([["sub/.gitignore", "sub/a.txt"], [], true]);
    expect(losesWork(loss)).toBe(true);
    await expect(removeWorktree(repo, worktree, false)).rejects.toThrow("submodules cannot be moved or removed");
    await removeWorktree(repo, worktree, true);
    expect(ran()).toEqual([]);
    expect(existsSync(worktree)).toBe(false);
  });

  it("are the folder itself where the submodule was never made ready and holds a person's file, which git names nowhere and removes unasked", async () => {
    const { repo, worktree, sub, toRemove } = await world({ ready: false });
    expect(await toRemove()).toMatchObject({ forced: false, loss: { ...LOST, submodules: [], submoduleCount: 0 } });
    put(sub, "notes.txt");
    expect(git(worktree, "status", "--porcelain", "--untracked-files=all", "--ignored")).toBe("");
    expect(await toRemove()).toMatchObject({ forced: false, loss: { ...LOST, untracked: ["sub/"], untrackedCount: 1 } });
    await removeWorktree(repo, worktree, false);
    expect(readdirSync(dirname(worktree))).toEqual([]);
  });
});

describe("the commits that go with a submodule (D2)", () => {
  it("are those its HEAD, a branch or a stash of it holds and no remote's branch and no tag there holds, though the work item's branch holds the pointer, and one the remote gave by its hash alone", async () => {
    const { lib, worktree, sub, read } = await world({ add: ["--name", "other"] });
    const kept = commit(sub, "on HEAD alone");
    commits(worktree, "move the submodule");
    git(sub, "checkout", "--quiet", "-b", "aside");
    const aside = commit(sub, "on a branch");
    git(sub, "checkout", "--quiet", "--detach", kept);
    const loss = await read();
    // The branch's own commit stands first.
    expect(loss.commits.map(({ subject }) => subject)).toEqual(["move the submodule", "sub: on a branch", "sub: on HEAD alone"]);
    expect(loss.commits.slice(1).map(({ hash }) => hash)).toEqual([short(sub, aside), short(sub, kept)]);
    expect(loss).toMatchObject({ commitCount: 3, uncommitted: [] });
    for (const text of ["first", "second"]) {
      writeFileSync(join(sub, "a.txt"), `${text}\n`);
      git(sub, "stash", "push", "--quiet", "-m", text);
    }
    expect((await read()).commits.map(({ subject }) => subject)).toEqual(expect.arrayContaining(["sub: On (no branch): first", "sub: On (no branch): second"]));
    git(sub, "stash", "clear");
    git(sub, "tag", "keeps", aside);
    expect((await read()).commits.map(({ subject }) => subject)).toEqual(["move the submodule"]);
    git(sub, "tag", "-d", "keeps");
    git(sub, "push", "--quiet", "origin", "aside");
    expect((await read()).commits.map(({ subject }) => subject)).toEqual(["move the submodule"]);
    // The remote holds this one on no branch, as a commit whose branch was deleted there.
    const alone = commit(lib, "on no branch of the remote");
    git(lib, "config", "uploadpack.allowAnySHA1InWant", "true");
    git(lib, "reset", "--quiet", "--hard", "HEAD^");
    git(sub, "-c", "protocol.file.allow=always", "fetch", "--quiet", lib, alone);
    git(sub, "checkout", "--quiet", "--detach", alone);
    expect((await read()).commits.map(({ subject }) => subject)).toEqual(["move the submodule", "sub: on no branch of the remote"]);
  });

  it.each(UNREACHED)("are none the work item started with, though no branch of the clone holds it, as %s leaves it, and are the one a person made on top of it alone, once the branch names that one too", async (unreached) => {
    const { worktree, sub, read, toRemove } = await world({ unreached });
    expect(git(sub, "branch", "--remotes", "--contains", "HEAD")).toBe("");
    const clean = await toRemove();
    expect(clean).toMatchObject({ forced: true, loss: { ...LOST, submodules: [SUB] } });
    expect(losesWork(clean.loss)).toBe(false);
    // Where the commit the work item started with is not known or not there, no commit is taken for a remote's.
    for (const unknown of [null, "1".repeat(40)]) expect((await read(unknown)).commits.map(({ subject }) => subject)).toContain("sub: the pinned commit");
    commit(sub, "made here");
    commits(worktree, "move the submodule");
    expect((await read()).commits.map(({ subject }) => subject)).toEqual(["move the submodule", "sub: made here"]);
  });

  it("are read where the clone lacks the commit the work item started with", async () => {
    const { lib, worktree, sub, read } = await world({ ready: false, unreached: "a branch deleted in its repository since" });
    rmSync(sub, { recursive: true });
    git(worktree, "clone", "--quiet", `file://${lib}`, SUB);
    commit(sub, "made here");
    expect(await read()).toMatchObject({ commits: [{ subject: "sub: made here" }], uncommitted: [SUB] });
  });

  it("are read where the submodule was deinitialized, and where the worktree's folder was removed by hand (D3)", async () => {
    const { repo, worktree, sub, toRemove, read } = await world({ add: ["--name", "other"] });
    commit(sub, "only here");
    git(sub, "checkout", "--quiet", "--detach", "origin/HEAD");
    git(worktree, "submodule", "--quiet", "deinit", "--force", SUB);
    expect(readdirSync(sub)).toEqual([]);
    // The branch the deinitialized one holds still has the commit, and its name is another than its path.
    git(join(gitDirectory(worktree), "modules", "other"), "branch", "--quiet", "keeps", "HEAD@{1}");
    const held = { commits: [{ subject: "sub: only here" }], commitCount: 1, submodules: [SUB], submoduleCount: 1 };
    expect(await toRemove()).toMatchObject({ forced: true, loss: held });
    rmSync(worktree, { recursive: true });
    expect(await read()).toMatchObject({ worktree, ...held });
    // Git asks for no force there, and takes the commit with its entry.
    await removeWorktree(repo, worktree, false);
    expect(await read()).toMatchObject({ worktree: null, ...LOST, submodules: [], submoduleCount: 0 });
  });

  it("are those of a submodule inside a submodule too, a deinitialized one among them, each under its path", async () => {
    const made = repository();
    const [lib, inner] = [library(cleanups), library(cleanups, { "inner.txt": "inner\n" })];
    adds(lib, inner, "in");
    adds(made.repo, lib);
    git(join(made.repo, SUB), "submodule", "--quiet", "deinit", "--all");
    const { branch, worktree } = await branchedWorktree({ folder: made.repo, title: "Lose", root: made.root });
    initializes(worktree);
    commit(join(worktree, SUB, "in"), "deep");
    git(join(worktree, SUB, "in"), "branch", "--quiet", "keeps");
    put(join(worktree, SUB, "in"), "new.txt");
    const loss = await readLoss(made.repo, branch, worktree);
    expect(loss).toMatchObject({ uncommitted: ["sub/in"], untracked: ["sub/in/new.txt"], commits: [{ subject: "sub/in: deep" }], submodules: [SUB, "sub/in"] });
    git(join(worktree, SUB), "submodule", "--quiet", "deinit", "--force", "in");
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ uncommitted: [], untracked: [], commits: [{ subject: "sub/in: deep" }], submodules: [SUB, "sub/in"] });
  });
});

describe("a submodule whose repository does not stand where git makes one", () => {
  it("goes with its commits where it stands in the folder, and stays with them where it stands outside the worktree", async () => {
    const { base, worktree, sub, read, toRemove } = await world({ ready: false });
    rmSync(sub, { recursive: true });
    git(worktree, "clone", "--quiet", join(base, "project", SUB), SUB);
    commit(sub, "inside the folder");
    commits(worktree, "move the submodule");
    expect(await read()).toMatchObject({ submodules: [SUB], commits: [{ subject: "move the submodule" }, { subject: "sub: inside the folder" }] });
    git(sub, "init", "--quiet", "--separate-git-dir", join(base, "outside.git"));
    put(sub, "new.txt");
    expect(await toRemove()).toMatchObject({ forced: true, loss: { submodules: [], commits: [{ subject: "move the submodule" }], untracked: ["sub/new.txt"] } });
  });
});

describe("what Owlery cannot read of a submodule", () => {
  it("stands among the files with changes and asks for the force, beside what it reads of the others: a look that failed, commits that cannot be read, a folder that cannot be opened and a repository that is damaged (D4)", async () => {
    const { repo, worktree, sub, read } = await world({ files: { "closed/x.txt": "x\n" } });
    const at = gitDirectory(sub);
    const modules = join(gitDirectory(worktree), "modules");
    const says = async () => {
      const loss = await read();
      expect(losesWork(loss)).toBe(true);
      return loss.uncommitted;
    };
    chmodSync(join(sub, "closed"), 0o000);
    cleanups.push(() => chmodSync(join(sub, "closed"), 0o755));
    expect(await says()).toContain("Owlery did not look inside sub/closed: Permission denied.");
    chmodSync(join(sub, "closed"), 0o755);
    expect((await read()).uncommitted).toEqual([]);
    // A branch that names a commit the repository lacks.
    writeFileSync(join(at, "refs", "heads", "lost"), `${"1".repeat(40)}\n`);
    expect(await says()).toEqual([expect.stringMatching(/^Owlery did not read the commits of sub: /u)]);
    rmSync(join(at, "refs", "heads", "lost"));
    // What a removed submodule left of its repository.
    mkdirSync(join(modules, "old", "objects"), { recursive: true });
    expect((await read()).uncommitted).toEqual([]);
    writeFileSync(join(modules, "old", "config"), "[core]\n");
    expect(await says()).toEqual([expect.stringMatching(/^Owlery did not look inside old: .* is no repository\.$/u)]);
    rmSync(join(modules, "old"), { recursive: true });
    writeFileSync(join(at, "index"), "no index");
    put(worktree, "own.txt");
    expect(await read()).toMatchObject({ uncommitted: [expect.stringMatching(/^Owlery did not look inside sub: /u)], untracked: ["own.txt"], submodules: [SUB] });
    rmSync(join(at, "HEAD"));
    expect(await says()).toEqual([expect.stringMatching(/^Owlery did not look inside sub: /u)]);
    // Git itself removes none of it unforced.
    await expect(removeWorktree(repo, worktree, false)).rejects.toThrow("submodules cannot be moved or removed");
  });

  it("is nothing where a submodule's empty folders alone are left, for which git still asks the force", async () => {
    const { worktree, toRemove } = await world({ ready: false });
    mkdirSync(join(gitDirectory(worktree), "modules", "libs"), { recursive: true });
    expect(await toRemove()).toMatchObject({ forced: true, loss: { ...LOST, submodules: [] } });
  });
});
