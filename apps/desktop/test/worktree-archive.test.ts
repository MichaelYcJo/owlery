// layer: process
// The store of an archive that removes a work item's folder
// (`src/daemon/worktree-archive.ts`): what it reads it would keep and leave
// out, the store it keeps the work in and the removal of the folder, the
// restore that puts each kept file, the staged state and the commits back,
// the copy of the work item's records and what it leaves where it cannot be
// made, the removal of a store, what a delete's loss names of a store, and what a
// start finds of an archive or a restore the daemon's end cut. Every case
// runs git on a temporary repository and starts no daemon.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { cp, rm } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { ARCHIVES_FOLDER, type Manifest, STORE_RECORD, keepInStore, planRestore, readArchive, readManifest, recoverStores, removeArchived, removeStore, restoreFromStore, storedRecord, storedWork } from "../src/daemon/worktree-archive";
import { readLoss } from "../src/daemon/worktree-loss";
import { createWorktree } from "../src/daemon/worktrees";
import { branchedWorktree, git, temporaryRepository } from "./repositories";
import { cleanups, logged } from "./daemon-run";
import { standIn } from "./stand-ins";
import { SUB, adds, initializes, library, plants } from "./submodule-worktrees";

// No case can end the daemon part way through a removal or a copy, nor fill the disk, so a case swaps in an `rm` or a `cp` that stops or refuses there; every other case removes and copies as the system does.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs/promises")>();
  return { ...actual, cp: vi.fn(actual.cp), rm: vi.fn(actual.rm) };
});

/** A temporary repository that ignores `.env`, `node_modules/` and `build/`, with `* text=auto`, an executable script and a link committed, and a run folder beside it. */
function repository() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  writeFileSync(join(made.repo, ".gitignore"), ".env\nnode_modules/\nbuild/\n");
  writeFileSync(join(made.repo, ".gitattributes"), "* text=auto\n");
  writeFileSync(join(made.repo, "run.sh"), "#!/bin/sh\necho run\n");
  chmodSync(join(made.repo, "run.sh"), 0o755);
  writeFileSync(join(made.repo, "gone.txt"), "deleted at the archive\n");
  writeFileSync(join(made.repo, "staged-gone.txt"), "deleted and staged\n");
  symlinkSync("README.md", join(made.repo, "readme-link"));
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "files");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { ...made, archives: join(runDir, ARCHIVES_FOLDER) };
}

/** A worktree on a branch of its own, with one commit of its own and a file of each kind an archive keeps or leaves out. */
async function worktreeWithWork(made: ReturnType<typeof repository>) {
  const place = await branchedWorktree({ folder: made.repo, title: "Work", root: made.root });
  const at = (path: string) => join(place.worktree, path);
  writeFileSync(at("committed.txt"), "committed on the branch\n");
  git(place.worktree, "add", "committed.txt");
  git(place.worktree, "commit", "--quiet", "-m", "work");
  // Changed and not staged, with CRLF line ends a stash would not give back.
  writeFileSync(at("README.md"), "changed\r\nnot staged\r\n");
  // Staged, then changed again.
  writeFileSync(at("run.sh"), "#!/bin/sh\necho staged\n");
  git(place.worktree, "add", "run.sh");
  writeFileSync(at("run.sh"), "#!/bin/sh\necho changed after the staging\n");
  // A new file staged.
  writeFileSync(at("new.txt"), "new and staged\n");
  git(place.worktree, "add", "new.txt");
  // Deleted and not staged, and deleted and staged.
  unlinkSync(at("gone.txt"));
  git(place.worktree, "rm", "--quiet", "staged-gone.txt");
  // A link that now leads elsewhere, and an untracked executable and link.
  unlinkSync(at("readme-link"));
  symlinkSync("new.txt", at("readme-link"));
  mkdirSync(at("notes"));
  writeFileSync(at("notes/untracked.sh"), "#!/bin/sh\necho untracked\n");
  chmodSync(at("notes/untracked.sh"), 0o750);
  symlinkSync("../README.md", at("notes/link"));
  // Ignored: a file, and two folders.
  writeFileSync(at(".env"), "KEY=work\n");
  mkdirSync(at("node_modules/dep"), { recursive: true });
  writeFileSync(at("node_modules/dep/index.js"), "x".repeat(20_000));
  mkdirSync(at("build"));
  writeFileSync(at("build/out.txt"), "built\n");
  return place;
}

/** Each path of a folder but its `.git`, with its kind and mode and its bytes or its link's target, and the folders `skip` names left out. */
function filesOf(folder: string, skip: readonly string[] = []): Record<string, string> {
  const found: Record<string, string> = {};
  const walk = (relative: string): void => {
    for (const name of readdirSync(join(folder, relative))) {
      const path = relative === "" ? name : `${relative}/${name}`;
      if (path === ".git" || skip.includes(path)) continue;
      const stats = lstatSync(join(folder, path));
      if (stats.isSymbolicLink()) found[path] = `link ${readlinkSync(join(folder, path))}`;
      else if (stats.isDirectory()) walk(path);
      else found[path] = `${(stats.mode & 0o777).toString(8)} ${createHash("sha1").update(readFileSync(join(folder, path))).digest("hex")}`;
    }
  };
  walk("");
  return found;
}

/** What git says of a worktree: its status, its staged diff, its head and the branch it has checked out. */
const gitSays = (worktree: string) => [git(worktree, "status", "--porcelain=v1", "-z", "--untracked-files=all"), git(worktree, "diff", "--cached", "--binary"), git(worktree, "rev-parse", "HEAD"), git(worktree, "branch", "--show-current")];

const ABOUT = { id: 7, at: 1234, issue: null, record: null };

/** What a start finds in the stores (`recoverStores`), once each removal it leaves to the daemon has run, as the daemon runs them after it listens. */
async function started(archives: string): Promise<{ stores: Manifest[]; unread: string[] }> {
  const { stores, unread, ends } = await recoverStores(archives);
  for (const { end } of ends) await end();
  return { stores, unread };
}

describe("the store of an archive that removes a work item's folder", () => {
  it("reads what the archive would keep and leave out, changing nothing: each kind counted, each ignored folder with its size, what the removal frees, and a stamp that a changed or a new kept file moves", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const before = [filesOf(place.worktree), ...gitSays(place.worktree)];
    const read = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: true });
    expect(read.removable).toBeNull();
    // README.md, run.sh, new.txt and readme-link stand changed; gone.txt and staged-gone.txt are gone; run.sh, new.txt and staged-gone.txt are staged.
    expect(read.kept).toEqual({ changed: 4, deleted: 2, staged: 3, untracked: 2, ignored: 1 });
    expect(read.leftOut.map((folder) => folder.path)).toEqual(["build/", "node_modules/"]);
    expect(read.leftOut.every((folder) => typeof folder.kilobytes === "number" && folder.kilobytes > 0)).toBe(true);
    expect(read.leftOutCount).toBe(2);
    expect(read.freesKilobytes).toBeGreaterThanOrEqual(read.leftOut.reduce((sum, folder) => sum + (folder.kilobytes ?? 0), 0));
    expect([filesOf(place.worktree), ...gitSays(place.worktree)]).toEqual(before);
    expect(existsSync(made.archives)).toBe(false);

    // The sizes are not part of the stamp, so a read without them stamps the same.
    const again = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: false });
    expect([again.stamp, again.leftOut.map((folder) => folder.kilobytes)]).toEqual([read.stamp, [null, null]]);
    // A changed file whose status stays the same moves the stamp, and so does a file that appears.
    writeFileSync(join(place.worktree, "README.md"), "changed again\n");
    const changed = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: false });
    expect(changed.stamp).not.toBe(read.stamp);
    writeFileSync(join(place.worktree, "appeared.txt"), "new\n");
    expect((await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: false })).stamp).not.toBe(changed.stamp);
    // A kept file frees nothing, so a large one that appears leaves the size the removal frees about where it was.
    writeFileSync(join(place.worktree, "large.bin"), Buffer.alloc(1024 * 1024, 1));
    const withLarge = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: true });
    expect(Math.abs((withLarge.freesKilobytes ?? 0) - (read.freesKilobytes ?? 0))).toBeLessThan(256);
  });

  it("leaves out only a folder git lists whole: a folder holding no tracked file, whose ignored file git lists one by one, is no folder left out, and the file is kept", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    mkdirSync(join(place.worktree, "config", "local"), { recursive: true });
    writeFileSync(join(place.worktree, "config", "local", ".env"), "SECRET=1\n");
    const read = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: false });
    expect([read.leftOut.map((folder) => folder.path), read.leftOutCount, read.kept.ignored]).toEqual([["build/", "node_modules/"], 2, 2]);
  });

  it("keeps the files, the staged state and the commits in the store with its manifest last, removes the folder with each left-out folder but those kept, and a restore gives back each kept file with its bytes, its mode and its link, and what `git status` and `git diff --cached` printed", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const atArchive = [filesOf(place.worktree, ["build"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, ["node_modules/"], { ...ABOUT, repo: made.repo });
    expect(manifest).toMatchObject({ version: 1, id: 7, repo: made.repo, worktree: place.worktree, head: { branch: place.branch, commit: String(atArchive[3]).trim() }, archivedAt: 1234, deleted: ["gone.txt", "staged-gone.txt"], leftOut: ["build/"] });
    expect(readManifest(store)).toEqual(manifest);
    // The branch's own commit is held by no other branch, so the store bundles it.
    expect(existsSync(join(store, "commits.bundle"))).toBe(true);
    await removeArchived(store, manifest, read.held);
    expect(existsSync(place.worktree)).toBe(false);
    expect(git(made.repo, "worktree", "list", "--porcelain")).not.toContain(place.worktree);
    expect(git(made.repo, "rev-parse", place.branch).trim()).toBe(String(atArchive[3]).trim());

    const plan = await planRestore(store, manifest);
    expect(plan).toMatchObject({ folder: place.worktree, blocked: null, moved: null, kept: { changed: 4, deleted: 2, staged: 3, untracked: 2, ignored: 2 }, setupCommand: null, includes: false });
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build"]), ...gitSays(place.worktree)]).toEqual(atArchive);
    // The left-out folder is not given back, and the store is gone once the worktree holds everything it kept.
    expect([existsSync(join(place.worktree, "build")), existsSync(store)]).toEqual([false, false]);
  });

  it("says why a folder cannot be removed: the main checkout, a folder git lists no worktree at, a locked worktree, a merge under way, a conflict, a submodule, a folder git cannot open, a folder that is gone, no run folder, and a store that stands at the store's folder; and says whether git lists the folder as a linked worktree", async () => {
    const made = repository();
    const store = join(made.archives, "7");
    const read = (worktree: string, at: string | null = store) => readArchive(made.repo, worktree, { store: at, sizes: false });
    const removable = async (worktree: string, at: string | null = store) => (await read(worktree, at)).removable;
    const linked = async (worktree: string, at: string | null = store) => (await read(worktree, at)).linked;
    expect(await removable(made.repo)).toBe(`${made.repo} is the repository's main checkout, so the archive keeps the folder.`);
    mkdirSync(join(made.base, "elsewhere"));
    expect(await removable(join(made.base, "elsewhere"))).toBe(`${join(made.base, "elsewhere")} is no worktree git lists, so the archive keeps the folder.`);
    expect(await removable(join(made.base, "gone"))).toBe(`The folder ${join(made.base, "gone")} is gone.`);
    expect([await linked(made.repo), await linked(join(made.base, "elsewhere")), await linked(join(made.base, "gone"))]).toEqual([false, false, false]);
    const place = await branchedWorktree({ folder: made.repo, title: "Work", root: made.root });
    expect([await linked(place.worktree), await linked(place.worktree, null)]).toEqual([true, true]);
    expect(await removable(place.worktree, null)).toBe("The daemon keeps no run folder, so it has nowhere to keep the files, and the archive keeps the folder.");
    // A store of no work item the daemon lists, as one left at a repository's removal, stands where this work item's would.
    mkdirSync(store, { recursive: true });
    expect([await removable(place.worktree), await linked(place.worktree)]).toEqual([`${store} holds an archive of no work item Owlery lists, so the archive keeps the folder.`, true]);
    rmSync(store, { recursive: true });
    git(made.repo, "worktree", "lock", place.worktree);
    expect([await removable(place.worktree), await linked(place.worktree)]).toEqual([`The worktree ${place.worktree} is locked, so git does not remove it.`, true]);
    git(made.repo, "worktree", "unlock", place.worktree);
    // Two branches that change one line of README.md each.
    writeFileSync(join(place.worktree, "README.md"), "mine\n");
    git(place.worktree, "commit", "--quiet", "-am", "mine");
    git(made.repo, "branch", "theirs", "main");
    const theirs = await createWorktree({ folder: made.repo, title: "Theirs", root: made.root, branch: "theirs" });
    writeFileSync(join(theirs.worktree, "README.md"), "theirs\n");
    git(theirs.worktree, "commit", "--quiet", "-am", "theirs");
    expect(() => git(place.worktree, "merge", "--quiet", "theirs")).toThrow();
    expect(await removable(place.worktree)).toBe("A merge is under way in the worktree, so the archive keeps the folder.");
    git(place.worktree, "merge", "--abort");
    // A conflict a stash's pop leaves names no merge.
    writeFileSync(join(place.worktree, "README.md"), "stashed\n");
    git(place.worktree, "stash", "--quiet");
    writeFileSync(join(place.worktree, "README.md"), "committed over it\n");
    git(place.worktree, "commit", "--quiet", "-am", "over");
    expect(() => git(place.worktree, "stash", "pop", "--quiet")).toThrow();
    expect(await removable(place.worktree)).toBe("The worktree holds a conflict git has not resolved, so the archive keeps the folder.");
    git(place.worktree, "checkout", "--quiet", "HEAD", "--", "README.md");
    expect(await removable(place.worktree)).toBeNull();
    const shut = join(place.worktree, "shut");
    mkdirSync(shut);
    writeFileSync(join(shut, "notes.txt"), "a person's\n");
    chmodSync(shut, 0o000);
    const closed = await removable(place.worktree);
    // Opened before the assertion, so the case's end can remove it.
    chmodSync(shut, 0o755);
    expect(closed).toBe("Owlery did not look inside shut: Permission denied. An archive would leave its files behind and out of the store, so the archive keeps the folder.");
    expect(await removable(place.worktree)).toBeNull();
    rmSync(shut, { recursive: true });
    git(place.worktree, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", made.repo, "sub");
    const HOLDS_SUB = "The worktree holds the submodule sub, and an archive keeps neither its files nor its commits, so the archive keeps the folder.";
    expect(await removable(place.worktree)).toBe(HOLDS_SUB);
    // The repository of a deinitialized one still stands in the worktree's git directory, and its folder is empty.
    git(place.worktree, "commit", "--quiet", "-m", "a submodule");
    git(place.worktree, "submodule", "--quiet", "deinit", "--force", "sub");
    expect(readdirSync(join(place.worktree, "sub"))).toEqual([]);
    expect(await removable(place.worktree)).toBe(HOLDS_SUB);
    // One that was never made ready holds nothing, unless a person put a file into its folder, which git names nowhere.
    rmSync(join(git(place.worktree, "rev-parse", "--absolute-git-dir").trim(), "modules"), { recursive: true });
    expect(await removable(place.worktree)).toBeNull();
    writeFileSync(join(place.worktree, "sub", "notes.txt"), "a person's\n");
    expect(await removable(place.worktree)).toBe(HOLDS_SUB);
  });

  it("looks inside no submodule, so nothing the configuration of one that a stage brought in names runs, and keeps the folder", async () => {
    const made = repository();
    adds(made.repo, library(cleanups));
    const place = await branchedWorktree({ folder: made.repo, title: "Work", root: made.root });
    initializes(place.worktree);
    const ran = plants(cleanups, join(place.worktree, SUB));
    // The times git compares are stale, so a git that looked inside would start the filter too.
    writeFileSync(join(place.worktree, SUB, "filtered.txt"), "changed\n");
    const read = await readArchive(made.repo, place.worktree, { store: join(made.archives, "7"), sizes: true });
    expect([read.removable, read.kept.changed]).toEqual([`The worktree holds the submodule ${SUB}, and an archive keeps neither its files nor its commits, so the archive keeps the folder.`, 0]);
    expect(ran()).toEqual([]);
  });

  it("keeps a change in a file the index has git pass over, and a restore gives it back", async () => {
    const made = repository();
    const place = await branchedWorktree({ folder: made.repo, title: "Work", root: made.root });
    const at = (path: string) => join(place.worktree, path);
    git(place.worktree, "update-index", "--assume-unchanged", "README.md", "gone.txt");
    git(place.worktree, "update-index", "--skip-worktree", "run.sh");
    writeFileSync(at("README.md"), "a person's\n");
    writeFileSync(at("run.sh"), "#!/bin/sh\necho a person's\n");
    rmSync(at("gone.txt"));
    expect(git(place.worktree, "status", "--porcelain")).toBe("");
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    await restoreFromStore(store, manifest);
    expect([readFileSync(at("README.md"), "utf8"), readFileSync(at("run.sh"), "utf8"), existsSync(at("gone.txt"))]).toEqual(["a person's\n", "#!/bin/sh\necho a person's\n", false]);
    // The flags go with the index, so git names each change now.
    expect(git(place.worktree, "status", "--porcelain")).toBe(" M README.md\n D gone.txt\n M run.sh\n");
  });

  it("plans a restore with each hook that runs as git makes the worktree, whose change moves the stamp, and with none where the restore cannot run", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    const none = await planRestore(store, manifest);
    expect(none.hook).toBeNull();
    const ran = join(made.base, "ran.txt");
    const folder = join(git(made.repo, "rev-parse", "--absolute-git-dir").trim(), "hooks");
    const files = ["applypatch-msg", "commit-msg", "post-checkout", "post-commit", "post-index-change", "post-merge", "pre-commit", "reference-transaction"];
    for (const name of files) standIn(join(folder, name), `echo '${join(folder, name)}' >> '${ran}'`);
    git(made.repo, "config", "hook.lint.event", "post-checkout");
    git(made.repo, "config", "hook.lint.command", `echo lint >> '${ran}'; true`);
    const plan = await planRestore(store, manifest);
    expect(plan.stamp).not.toBe(none.stamp);
    writeFileSync(place.worktree, "a file where the folder stood\n");
    expect((await planRestore(store, manifest)).hook).toBeNull();
    rmSync(place.worktree);
    rmSync(ran, { force: true });
    await restoreFromStore(store, manifest);
    // What ran is what the plan named, and nothing else.
    const named = (plan.hook ?? "").split("\n").map((hook) => (hook.startsWith("hook.lint.command = ") ? "lint" : hook));
    expect([...new Set(readFileSync(ran, "utf8").trim().split("\n"))].sort()).toEqual([...named].sort());
    expect(named).toHaveLength(4);
  });

  it("plans a restore that the folder's path or a branch checked out elsewhere blocks, names the archived commit and the tip of a branch that moved, and restores on the tip with the kept files laid over it", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    const archived = manifest.head.commit;

    writeFileSync(place.worktree, "a file where the folder stood\n");
    expect((await planRestore(store, manifest)).blocked).toBe(`${place.worktree} holds a file or folder now, so the worktree cannot come back there.`);
    rmSync(place.worktree);
    const other = join(made.base, "other");
    git(made.repo, "worktree", "add", "--quiet", other, place.branch);
    expect((await planRestore(store, manifest)).blocked).toBe(`The branch ${place.branch} is checked out in ${other}, so the restore cannot check it out.`);
    writeFileSync(join(other, "moved.txt"), "moved\n");
    git(other, "add", "moved.txt");
    git(other, "commit", "--quiet", "-m", "moved");
    git(made.repo, "worktree", "remove", other);
    const tip = git(made.repo, "rev-parse", place.branch).trim();
    const moved = await planRestore(store, manifest);
    expect([moved.blocked, moved.moved]).toEqual([null, { from: archived, to: tip }]);
    await restoreFromStore(store, manifest);
    expect(git(place.worktree, "rev-parse", "HEAD").trim()).toBe(tip);
    expect([readFileSync(join(place.worktree, "moved.txt"), "utf8"), readFileSync(join(place.worktree, "README.md"), "utf8"), existsSync(join(place.worktree, "gone.txt"))]).toEqual(["moved\n", "changed\r\nnot staged\r\n", false]);
  });

  it("makes the branch again at the archived commit where it is gone, from the store's bundle once git no longer holds the commit, and puts a worktree that had no branch back detached at its commit", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    git(made.repo, "branch", "-D", place.branch);
    git(made.repo, "reflog", "expire", "--expire=now", "--all");
    git(made.repo, "gc", "--quiet", "--prune=now");
    expect(() => git(made.repo, "cat-file", "-e", `${manifest.head.commit}^{commit}`)).toThrow();
    expect((await planRestore(store, manifest)).moved).toEqual({ from: manifest.head.commit, to: null });
    await restoreFromStore(store, manifest);
    expect([git(place.worktree, "branch", "--show-current").trim(), git(made.repo, "rev-parse", place.branch).trim()]).toEqual([place.branch, manifest.head.commit]);

    // A worktree with no branch, whose own commit only its HEAD holds.
    const detached = await createWorktree({ folder: made.repo, title: "Detached", root: made.root });
    writeFileSync(join(detached.worktree, "only-here.txt"), "only HEAD holds it\n");
    git(detached.worktree, "add", "only-here.txt");
    git(detached.worktree, "commit", "--quiet", "-m", "only here");
    const head = git(detached.worktree, "rev-parse", "HEAD").trim();
    const second = join(made.archives, "8");
    const readDetached = await readArchive(made.repo, detached.worktree, { store: second, sizes: false });
    const kept = await keepInStore(second, readDetached, [], { ...ABOUT, id: 8, repo: made.repo });
    expect([kept.head, existsSync(join(second, "commits.bundle"))]).toEqual([{ branch: null, commit: head }, true]);
    await removeArchived(second, kept, readDetached.held);
    git(made.repo, "reflog", "expire", "--expire=now", "--all");
    git(made.repo, "gc", "--quiet", "--prune=now");
    await restoreFromStore(second, kept);
    expect([git(detached.worktree, "rev-parse", "HEAD").trim(), git(detached.worktree, "branch", "--show-current").trim()]).toEqual([head, ""]);
  });

  it("blocks the restore where the archived commit stands in no branch, in no bundle of the store and no longer in git", async () => {
    const made = repository();
    const place = await branchedWorktree({ folder: made.repo, title: "Shared", root: made.root });
    writeFileSync(join(place.worktree, "shared.txt"), "shared\n");
    git(place.worktree, "add", "shared.txt");
    git(place.worktree, "commit", "--quiet", "-m", "shared");
    // Another branch holds the commit at the archive, so the store keeps no bundle of it.
    git(made.repo, "branch", "keeper", place.branch);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    expect(manifest.bundle).toBe(false);
    await removeArchived(store, manifest, read.held);
    git(made.repo, "branch", "-D", place.branch, "keeper");
    git(made.repo, "reflog", "expire", "--expire=now", "--all");
    git(made.repo, "gc", "--quiet", "--prune=now");
    const sentence = `The archived commit ${manifest.head.commit.slice(0, 7)} stands in no branch and in no bundle of the store, so the worktree cannot come back.`;
    expect((await planRestore(store, manifest)).blocked).toBe(sentence);
    await expect(restoreFromStore(store, manifest)).rejects.toThrow(sentence);
  });

  it("keeps the work where git refuses the removal: a refusal that removed nothing takes the store away with the folder whole, and one that removed part of the folder leaves the store, whose worktree blocks no restore and which the next start ends", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const whole = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const path = process.env.PATH ?? "";
    const bin = join(made.root, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    /** A git that runs each command but the removal of a worktree, at which it runs `first` and refuses. */
    const refusing = (first: string): void => {
      standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then ${first} echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${bin}:${path}`;
    };
    refusing("");
    let read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    let manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await expect(removeArchived(store, manifest, read.held)).rejects.toThrow("fatal: refused by the stand-in");
    expect([existsSync(store), filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual([false, ...whole]);

    refusing(`rm -f '${join(place.worktree, "README.md")}';`);
    read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await expect(removeArchived(store, manifest, read.held)).rejects.toThrow("Git removed the folder in part: fatal: refused by the stand-in The store keeps every file the archive kept, and the next start of the daemon ends the removal.");
    process.env.PATH = path;
    expect(existsSync(join(store, "manifest.json"))).toBe(true);
    expect((await planRestore(store, manifest)).blocked).toBeNull();
    expect(await started(made.archives)).toEqual({ stores: [manifest], unread: [] });
    expect(existsSync(place.worktree)).toBe(false);
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(whole);
  });

  it("takes git's refusal of a worktree locked after the plan's last read for a removal that removed nothing: the store goes and the folder stands whole", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const whole = [filesOf(place.worktree), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    git(made.repo, "worktree", "lock", place.worktree);
    const refusal = await removeArchived(store, manifest, read.held).then(
      () => null,
      (error: unknown) => (error instanceof Error ? error.message : String(error)),
    );
    expect(refusal).toMatch(/^fatal: cannot remove a locked working tree/);
    expect([existsSync(store), filesOf(place.worktree), ...gitSays(place.worktree)]).toEqual([false, ...whole]);
  });

  it("removes a store's manifest before the rest of it, so a restore whose removal of the store is cut part way leaves no manifest over a store that lost files, and the next start removes that store with the worktree whole", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    // No case can end the daemon between two removals, so the removal of the store as a whole takes its kept files and stops there, as an end of the daemon would.
    const { rm: removed } = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    cleanups.push(() => {
      vi.mocked(rm).mockImplementation(removed);
    });
    vi.mocked(rm).mockImplementation(async (path, options) => {
      if (String(path) !== store) return removed(path, options);
      await removed(join(store, "files"), { recursive: true, force: true });
      throw new Error("cut by the case");
    });
    await expect(restoreFromStore(store, manifest)).rejects.toThrow("cut by the case");
    vi.mocked(rm).mockImplementation(removed);
    expect([existsSync(join(store, "manifest.json")), existsSync(join(store, "files"))]).toEqual([false, false]);
    expect(await started(made.archives)).toEqual({ stores: [], unread: [] });
    expect([existsSync(store), filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual([false, ...atArchive]);
  });

  it("names in a delete's loss what a store keeps: each kept path by its kind, the store's folder, the commits of the archived commit no other ref holds, and that commit alone where git no longer holds it and the bundle does; and, where git reads nothing in the repository, the store's folder alone, which a delete leaves", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, ["node_modules/"], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    const stored = storedWork(store, manifest);
    expect(stored).toEqual({ folder: store, commit: manifest.head.commit, bundle: true, uncommitted: ["README.md", "gone.txt", "new.txt", "readme-link", "run.sh", "staged-gone.txt"], untracked: ["notes/link", "notes/untracked.sh"], ignored: [".env", "node_modules/"] });
    const loss = await readLoss(made.repo, place.branch, place.worktree, stored);
    expect(loss).toMatchObject({ branch: place.branch, worktree: null, archive: store, commitCount: 1, uncommitted: stored.uncommitted, uncommittedCount: 6, untracked: stored.untracked, untrackedCount: 2, ignored: stored.ignored, ignoredCount: 2, blocked: null, unreachable: false });
    expect(loss.commits.map(({ subject }) => subject)).toEqual(["work"]);
    expect((await readLoss(made.repo, place.branch, place.worktree)).stamp).not.toBe(loss.stamp);
    // A store a later archive of the work item kept at the same folder, with other files, is another loss.
    expect((await readLoss(made.repo, place.branch, place.worktree, { ...stored, untracked: ["notes/link"] })).stamp).not.toBe(loss.stamp);

    // A branch deleted by hand leaves the archived commit's own commits to the store alone.
    git(made.repo, "branch", "-D", place.branch);
    const branchGone = await readLoss(made.repo, place.branch, place.worktree, stored);
    expect([branchGone.branch, branchGone.commits.map(({ subject }) => subject)]).toEqual([null, ["work"]]);
    git(made.repo, "reflog", "expire", "--expire=now", "--all");
    git(made.repo, "gc", "--quiet", "--prune=now");
    expect(await readLoss(made.repo, place.branch, place.worktree, stored)).toMatchObject({ branch: null, archive: store, commits: [{ hash: manifest.head.commit.slice(0, 7), subject: "Git no longer holds this commit, and the archive's bundle keeps it." }], commitCount: 1 });
    const unreachable = await readLoss(join(made.base, "gone"), place.branch, place.worktree, stored);
    expect(unreachable).toMatchObject({ archive: store, commitCount: 0, uncommittedCount: 0, untrackedCount: 0, ignoredCount: 0, unreachable: true });
    expect(unreachable.stamp).not.toBe((await readLoss(join(made.base, "gone"), place.branch, place.worktree)).stamp);
  });

  it("keeps the store of a restore that failed once git put the worktree back, and a restore asked again ends the work", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    // A kept file the restore cannot read fails it after git put the worktree back.
    const kept = join(store, "files", ".env");
    const mode = lstatSync(kept).mode & 0o777;
    chmodSync(kept, 0o000);
    await expect(restoreFromStore(store, manifest)).rejects.toThrow();
    chmodSync(kept, mode);
    expect(git(made.repo, "worktree", "list", "--porcelain")).toContain(place.worktree);
    expect(await started(made.archives)).toEqual({ stores: [manifest], unread: [] });
    expect((await planRestore(store, manifest)).blocked).toBeNull();
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
    expect(existsSync(store)).toBe(false);
  });

  it("finds at a start a store the daemon's end cut, and leaves each removal to the steps it gives the daemon: removes one with no manifest and one whose removal had not begun, with the folder whole, and ends a removal that had begun, whose store restores every file", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const whole = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    // Cut before the manifest: the store is incomplete.
    let read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    rmSync(join(store, "manifest.json"));
    // The read itself removes nothing: the store stands until the daemon runs the step it gives.
    let found = await recoverStores(made.archives);
    expect([found.stores, found.ends, existsSync(store)]).toEqual([[], [{ id: ABOUT.id, repo: null, end: expect.any(Function) }], true]);
    for (const { end } of found.ends) await end();
    expect(existsSync(store)).toBe(false);
    // Cut after the manifest, before the removal began.
    read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    found = await recoverStores(made.archives);
    expect([found.stores, found.ends, existsSync(join(store, "manifest.json"))]).toEqual([[], [{ id: ABOUT.id, repo: made.repo, end: expect.any(Function) }], true]);
    for (const { end } of found.ends) await end();
    expect([existsSync(store), filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual([false, ...whole]);

    // Cut once the removal began, with some files of the folder gone.
    read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    writeFileSync(join(store, "removing"), "");
    rmSync(join(place.worktree, "notes"), { recursive: true });
    rmSync(join(place.worktree, "README.md"));
    found = await recoverStores(made.archives);
    // The worktree the cut removal left stands until the daemon runs the step that ends the removal, and blocks no restore meanwhile.
    expect([found.stores, found.ends, existsSync(place.worktree), (await planRestore(store, manifest)).blocked]).toEqual([[manifest], [{ id: ABOUT.id, repo: made.repo, end: expect.any(Function) }], true, null]);
    for (const { end } of found.ends) await end();
    expect([existsSync(place.worktree), git(made.repo, "worktree", "list", "--porcelain").includes(place.worktree)]).toEqual([false, false]);
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree), ...gitSays(place.worktree)]).toEqual(whole);
  });

  it("keeps the store of a restore the daemon's end cut once the worktree came back, and a restore asked again ends the work", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    // Cut after git put the worktree back and before the files were laid in it.
    writeFileSync(join(store, "restoring"), "");
    git(made.repo, "worktree", "add", "--quiet", place.worktree, place.branch);
    expect(await started(made.archives)).toEqual({ stores: [manifest], unread: [] });
    expect((await planRestore(store, manifest)).blocked).toBeNull();
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
    expect(existsSync(store)).toBe(false);
  });

  it("leaves a worktree someone made at the folder of an archive whose removal ended: the restore's plan is blocked, and a start names no removal to end", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    // A person's own worktree at the path, as `git worktree add` by hand, or a creation of a daemon of an earlier build that reads no store, makes.
    git(made.repo, "worktree", "add", "--quiet", "-b", "mine", place.worktree);
    writeFileSync(join(place.worktree, "mine.txt"), "the person's own work\n");
    expect((await planRestore(store, manifest)).blocked).toBe(`${place.worktree} holds a file or folder now, so the worktree cannot come back there.`);
    expect(await started(made.archives)).toEqual({ stores: [manifest], unread: [] });
    expect([readFileSync(join(place.worktree, "mine.txt"), "utf8"), git(place.worktree, "branch", "--show-current").trim()]).toEqual(["the person's own work\n", "mine"]);
  });

  it("names in the manifest the issue the archive read, or null, and reads a manifest with no such field, or whose field is neither null nor an issue, as one that names none, with everything else it holds (H1)", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const issue = { number: 7, title: "Start from an issue", url: "https://github.com/owner/project/issues/7" };
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo, issue });
    const written = JSON.parse(readFileSync(join(store, "manifest.json"), "utf8")) as Record<string, unknown>;
    expect([written.version, written.issue]).toEqual([1, issue]);
    /** The manifest as it reads with its field `issue` as given, or with no such field. */
    const readWith = (field?: unknown): Manifest | null => {
      const { issue: _named, ...rest } = written;
      writeFileSync(join(store, "manifest.json"), JSON.stringify(field === undefined ? rest : { ...rest, issue: field }));
      return readManifest(store);
    };
    expect([readWith(issue)?.issue, readWith(null)?.issue]).toEqual([issue, null]);
    const { issue: _named, ...others } = manifest;
    for (const field of [undefined, "#7", 7, { number: "7", title: "", url: "" }, { number: 7, url: "" }, { number: 7, title: "" }]) expect(readWith(field), JSON.stringify(field)).toStrictEqual({ ...others, issue: undefined });
  });

  it("gives back a file added with `git add --intent-to-add` as one, so `git status` prints at the restore what it printed at the archive", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    writeFileSync(join(place.worktree, "intended.txt"), "added with its intent\n");
    git(place.worktree, "add", "--intent-to-add", "intended.txt");
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    expect(String(atArchive[1])).toContain(" A intended.txt\0");
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    expect([manifest.intentToAdd, manifest.kept.changed.includes("intended.txt"), manifest.staged.some(({ path }) => path === "intended.txt")]).toEqual([["intended.txt"], true, false]);
    // A manifest written before the store kept intent-to-add entries reads as one that names none.
    const older = join(made.base, "older-store");
    mkdirSync(older);
    const { intentToAdd: _named, ...written } = JSON.parse(readFileSync(join(store, "manifest.json"), "utf8")) as Manifest;
    writeFileSync(join(older, "manifest.json"), JSON.stringify(written));
    expect(readManifest(older)?.intentToAdd).toEqual([]);
    await removeArchived(store, manifest, read.held);
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
  });

  it("gives back each intent-to-add entry as the path itself: one whose path holds brackets adds no file its pattern would match, and one an ignore file now covers comes back as the index held it", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const at = (path: string): string => join(place.worktree, path);
    mkdirSync(at("app/[id]"), { recursive: true });
    mkdirSync(at("app/i"), { recursive: true });
    writeFileSync(at("app/[id]/page.tsx"), "dynamic\n");
    // An untracked file the pattern `app/[id]/page.tsx` matches, as a web framework's dynamic route stands beside a plain one.
    writeFileSync(at("app/i/page.tsx"), "other\n");
    writeFileSync(at("x.log"), "log\n");
    git(place.worktree, "add", "--intent-to-add", "--", ":(literal)app/[id]/page.tsx", "x.log");
    // Ignored once added, so git refuses to add it again unless forced.
    writeFileSync(at(".gitignore"), ".env\nnode_modules/\nbuild/\n*.log\n");
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    expect(String(atArchive[1])).toContain(" A app/[id]/page.tsx\0");
    expect(String(atArchive[1])).toContain("?? app/i/page.tsx\0");
    expect(String(atArchive[1])).toContain(" A x.log\0");
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    expect([...manifest.intentToAdd].sort()).toEqual(["app/[id]/page.tsx", "x.log"]);
    await removeArchived(store, manifest, read.held);
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
    expect(existsSync(store)).toBe(false);
  });

  it("restores where git still lists a worktree at the folder whose folder is gone, which holds nothing: the listing goes, and the branch it named stays", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    // A worktree made at the path and then removed by hand, folder and all, which git lists until it prunes.
    git(made.repo, "worktree", "add", "--quiet", "-b", "mine", place.worktree);
    rmSync(place.worktree, { recursive: true, force: true });
    expect(git(made.repo, "worktree", "list", "--porcelain")).toContain(place.worktree);
    expect((await planRestore(store, manifest)).blocked).toBeNull();
    await restoreFromStore(store, manifest);
    expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
    expect([git(place.worktree, "branch", "--show-current").trim(), git(made.repo, "branch", "--list", "mine").trim()]).toEqual([place.branch, "mine"]);
    expect(existsSync(store)).toBe(false);
  });

  it("refuses to write a staged entry whose bytes in the store no longer hash to the object the index held, and keeps the store for a restore asked again", async () => {
    const made = repository();
    const place = await worktreeWithWork(made);
    const store = join(made.archives, "7");
    const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
    const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
    await removeArchived(store, manifest, read.held);
    const number = manifest.staged.findIndex(({ object, mode }) => object !== null && mode !== "160000");
    const entry = manifest.staged[number]!;
    writeFileSync(join(store, "staged", String(number)), "bytes the index never held\n");
    await expect(restoreFromStore(store, manifest)).rejects.toThrow(`The store's staged ${entry.path} no longer hashes to ${entry.object ?? ""}, so its staged state was not put back.`);
    expect([existsSync(join(store, "manifest.json")), existsSync(join(store, "restoring"))]).toEqual([true, true]);
  });
});

/** The directory of records the cases below keep, from the worktree's top. */
const RECORD = "agentory/threads/1-work";

/** A worktree whose directory of records holds files a commit holds, one changed since, one no commit holds, one git ignores in a folder the archive leaves out, a link, a pipe and a screenshot, beside another work item's directory. */
async function worktreeWithRecords(made: ReturnType<typeof repository>) {
  const place = await branchedWorktree({ folder: made.repo, title: "Records", root: made.root });
  const at = (path: string) => join(place.worktree, RECORD, path);
  mkdirSync(at("trail/rounds"), { recursive: true });
  mkdirSync(at("screenshots"));
  mkdirSync(join(place.worktree, "agentory/threads/2-other"));
  writeFileSync(join(place.worktree, "agentory/threads/2-other/routing.md"), "another's\n");
  writeFileSync(at("routing.md"), "routing\n");
  writeFileSync(at("trail/rounds/round-1.md"), "round\n");
  writeFileSync(at("screenshots/view.png"), "shot\n");
  symlinkSync("routing.md", at("link.md"));
  git(place.worktree, "add", "--all");
  git(place.worktree, "commit", "--quiet", "-m", "records");
  writeFileSync(at("routing.md"), "changed\n");
  writeFileSync(at("decisions.md"), "in no commit\n");
  mkdirSync(at("build"));
  writeFileSync(at("build/out.txt"), "ignored\n");
  execFileSync("mkfifo", [at("pipe")]);
  const store = join(made.archives, "7");
  const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
  return { ...place, at, store, read, keep: () => keepInStore(store, read, [], { ...ABOUT, repo: made.repo, record: RECORD }) };
}

describe("the copy of the records in the store", () => {
  it("holds the work item's directory as the worktree held it, in a commit or in none, a link as a link, without its screenshots, a pipe and another work item's directory, goes with the store, and is null in the manifest where the worktree held none (H1, R4, R9)", async () => {
    const made = repository();
    const { worktree, store, read, keep } = await worktreeWithRecords(made);
    const manifest = await keep();
    expect([manifest.record, readManifest(store)]).toEqual([RECORD, manifest]);
    const all = filesOf(join(store, STORE_RECORD));
    expect(Object.keys(all).sort()).toEqual(["build/out.txt", "decisions.md", "link.md", "routing.md", "trail/rounds/round-1.md"].map((path) => `${RECORD}/${path}`));
    expect([all[`${RECORD}/link.md`], readFileSync(join(store, STORE_RECORD, RECORD, "routing.md"), "utf8")]).toEqual(["link routing.md", "changed\n"]);
    expect(storedRecord(store, manifest)).toEqual({ issue: null, copy: { path: RECORD, folder: join(store, STORE_RECORD, RECORD) } });
    await removeStore(store);
    expect(existsSync(store)).toBe(false);

    const none = await keepInStore(store, await readArchive(made.repo, worktree, { store, sizes: false }), [], { ...ABOUT, repo: made.repo });
    expect([none.record, readManifest(store)?.record, existsSync(join(store, STORE_RECORD)), storedRecord(store, none)]).toEqual([null, null, false, { issue: null, copy: null }]);
    expect(read.removable).toBeNull();
  });

  it("holds what the work item's directory leads to where the directory is a link, as the lists read it", async () => {
    const made = repository();
    const { worktree, at, store, keep } = await worktreeWithRecords(made);
    renameSync(join(worktree, RECORD), join(worktree, "records"));
    symlinkSync("../../records", join(worktree, RECORD));
    expect(readFileSync(at("decisions.md"), "utf8")).toBe("in no commit\n");
    await keep();
    expect([lstatSync(join(store, STORE_RECORD, RECORD)).isDirectory(), readFileSync(join(store, STORE_RECORD, RECORD, "decisions.md"), "utf8")]).toEqual([true, "in no commit\n"]);
  });

  it("reads a manifest whose field names no directory of records as one of a store that holds no copy", async () => {
    const made = repository();
    const { store, keep } = await worktreeWithRecords(made);
    await keep();
    const written = JSON.parse(readFileSync(join(store, "manifest.json"), "utf8")) as Record<string, unknown>;
    for (const record of [undefined, 7, "", "agentory/threads", "agentory/threads/", "agentory/threads/..", "agentory/threads/../../files", "other/threads/1-work", "agentory/other/1-work"]) {
      writeFileSync(join(store, "manifest.json"), JSON.stringify({ ...written, record }));
      const read = readManifest(store);
      expect([read?.id, read?.record, storedRecord(store, read!).copy], String(record)).toEqual([7, undefined, undefined]);
    }
  });

  it("fails no archive where it cannot be made, at a full disk or at a file that cannot be read: the store keeps the work, holds no part of the copy, names none in its manifest and restores, and the log says why (R9)", async () => {
    const made = repository();
    const { worktree, at, store, read, keep } = await worktreeWithRecords(made);
    const stood = filesOf(join(worktree, RECORD), ["build", "pipe"]);
    const said = logged();
    /** The store as an archive leaves it that made no copy. */
    const without = async () => {
      const manifest = await keep();
      expect(["record" in manifest, readManifest(store)?.record, readdirSync(store).sort()]).toEqual([false, undefined, ["commits.bundle", "files", "manifest.json", "staged"]]);
      return manifest;
    };
    const { cp: copies } = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    vi.mocked(cp).mockImplementation(async (source, target, options) => {
      await copies(source, target, options);
      // The disk is full once the copy wrote its files.
      if (String(target).includes(`${STORE_RECORD}.new`)) throw Object.assign(new Error("ENOSPC: no space left on device, copyfile"), { code: "ENOSPC" });
    });
    try {
      await without();
    } finally {
      vi.mocked(cp).mockImplementation(copies);
    }
    await removeStore(store);
    // A file of a folder git ignores, which the archive leaves out and reads for nothing else.
    chmodSync(at("build/out.txt"), 0o000);
    const manifest = await without();
    expect(said).toEqual([expect.stringMatching(/^the records of work item 7 were not copied into its archive's store, .*ENOSPC/u), expect.stringMatching(/^the records of work item 7 .*EACCES/u)]);
    await removeArchived(store, manifest, read.held);
    expect(existsSync(worktree)).toBe(false);
    await restoreFromStore(store, manifest);
    expect(filesOf(join(worktree, RECORD))).toEqual(stood);
  });

  it("stands at its place only once it is whole, so the daemon's end in the middle of it leaves a store with no manifest, which the next start removes with the folder whole", async () => {
    const made = repository();
    const { worktree, store, keep } = await worktreeWithRecords(made);
    const { cp: copies } = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
    const cut = join(made.base, "cut", ARCHIVES_FOLDER);
    vi.mocked(cp).mockImplementation(async (source, target, options) => {
      await copies(source, target, options);
      // The run folder as an end of the daemon would leave it here.
      if (String(target).includes(`${STORE_RECORD}.new`)) cpSync(made.archives, cut, { recursive: true, verbatimSymlinks: true });
    });
    try {
      await keep();
    } finally {
      vi.mocked(cp).mockImplementation(copies);
    }
    await removeStore(store);
    expect(readdirSync(join(cut, "7")).sort()).toEqual(["commits.bundle", "files", "manifest.json.new", `${STORE_RECORD}.new`, "staged"]);
    expect(await started(cut)).toEqual({ stores: [], unread: [] });
    expect([readdirSync(cut), readFileSync(join(worktree, RECORD, "decisions.md"), "utf8")]).toEqual([[], "in no commit\n"]);
  });

  it("leaves a store that a daemon of an earlier build restores and deletes as before: the manifest reads by the fields and the version that daemon asks for, and a restore that knows those fields alone puts every kept file back and removes the store with the copy (R7)", async () => {
    const made = repository();
    const { worktree, store, read, keep } = await worktreeWithRecords(made);
    const stood = [filesOf(join(worktree, RECORD), ["build", "pipe"]), ...gitSays(worktree)];
    await removeArchived(store, await keep(), read.held);
    const written = JSON.parse(readFileSync(join(store, "manifest.json"), "utf8")) as Manifest;
    // What `worktree-archive.ts#readManifest` of release 0.19.0 refuses a manifest without, and the fields it and its restore read beside them.
    expect([written.version, typeof written.id, typeof written.repo, typeof written.worktree, typeof written.head.commit, typeof written.archivedAt, typeof written.kept]).toEqual([1, "number", "string", "string", "string", "number", "object"]);
    expect([written.deleted, written.staged, written.leftOut, written.intentToAdd].map(Array.isArray)).toEqual([true, true, true, true]);
    const { version, id, repo, worktree: folder, head, archivedAt, kept, deleted, staged, intentToAdd, leftOut, bundle, issue } = written;
    const known: Manifest = { version, id, repo, worktree: folder, head, archivedAt, kept, deleted, staged, intentToAdd, leftOut, bundle, ...(issue === undefined ? {} : { issue }) };
    expect(await started(made.archives)).toMatchObject({ stores: [known], unread: [] });
    expect((await planRestore(store, known)).blocked).toBeNull();
    await restoreFromStore(store, known);
    expect([filesOf(join(worktree, RECORD)), ...gitSays(worktree)]).toEqual(stood);
    expect(existsSync(store)).toBe(false);
  });
});
