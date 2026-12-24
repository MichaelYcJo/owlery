// layer: process
// The snapshot of a worktree (`src/daemon/worktree-snapshot.ts`): the tree of
// every file git does not ignore, written through an index file of the
// daemon's own, with nothing of the repository's changed. Each case runs git
// in a temporary repository; the bounds of a turn that write the snapshots
// are `turn-bounds.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SNAPSHOT_END_GRACE_MS, snapshotWorktree } from "../src/daemon/worktree-snapshot";
import { heldGit } from "./daemon-run";
import { recordReading } from "./recorded-times";
import { git } from "./repositories";
import { until } from "./waits";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Writes each file under the folder. */
function written(folder: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(folder, path), text);
}

/** Each path the tree holds, as git lists it. */
function pathsOf(repo: string, tree: string): string[] {
  return git(repo, "ls-tree", "-r", "--name-only", tree).split("\n").filter((line) => line !== "");
}

/** What a case compares before and after a snapshot: the worktree's status, its index's bytes, the repository's refs and the files of the folder the index file stands in. */
function untouched(worktree: string, folder: string): unknown[] {
  const index = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "index").trim();
  return [git(worktree, "status", "--porcelain=v1", "--untracked-files=all"), readFileSync(index, "base64"), git(worktree, "for-each-ref"), readdirSync(folder)];
}

/**
 * A repository whose clean filter starts a process of its own and waits for
 * it, each writing its id where the case reads it, the started one's first:
 * under `trapped` both ignore SIGTERM, and under `escaped` the started one
 * leads a session of its own, out of git's process group, and holds git's
 * error pipe. Under `long-running` the same script is the repository's
 * long-running filter (`filter.<driver>.process`), and under `fsmonitor` its
 * fsmonitor hook (`core.fsmonitor`), which `git add --all` runs and waits
 * for. `ids` gives the ids written so far, and `alive` says of one whether it
 * still runs. The cleanup signals each id written, and takes one no process
 * runs under for ended. The filter waits only while the process it started
 * runs, and ends once that process ended, so a run cut short before its
 * cleanups leaves no filter spinning on a `wait` with no child.
 */
function hangingFilter(mode: "plain" | "trapped" | "escaped" | "long-running" | "fsmonitor") {
  const { repo, base } = repository();
  const folder = join(base, "snapshots");
  mkdirSync(folder);
  const filter = join(base, "hanging-filter.sh");
  // The process that leaves git's group writes its id only once it has left, so a case that reads the id reads it out of the group.
  // Each id is written to a file of its own and renamed into place whole: `ids` reads each file once it stands, and an empty one would give the id 0, which the cleanup would signal.
  const [sleepPid, filterPid] = [join(base, "sleep.pid"), join(base, "filter.pid")];
  const started =
    mode === "escaped"
      ? `/usr/bin/perl -MPOSIX -e 'setsid(); my $p = shift; open(my $f, ">", "$p.new"); print $f $$; close $f; rename("$p.new", $p); sleep 600' '${sleepPid}' &\n`
      : `sleep 600 &\necho $! > '${sleepPid}.new' && /bin/mv -f '${sleepPid}.new' '${sleepPid}'\n`;
  writeFileSync(filter, `${mode === "trapped" ? "trap '' TERM\n" : ""}${started}echo $$ > '${filterPid}.new' && /bin/mv -f '${filterPid}.new' '${filterPid}'\nstarted=$!\nwhile kill -0 \"$started\" 2>/dev/null; do wait; done\n`);
  if (mode === "fsmonitor") {
    chmodSync(filter, 0o755);
    git(repo, "config", "core.fsmonitor", filter);
  } else {
    git(repo, "config", mode === "long-running" ? "filter.hang.process" : "filter.hang.clean", `/bin/sh '${filter}'`);
    writeFileSync(join(repo, ".gitattributes"), "*.txt filter=hang\n");
  }
  writeFileSync(join(repo, "held.txt"), "held\n");
  const ids = (): number[] => ["sleep.pid", "filter.pid"].filter((name) => existsSync(join(base, name))).map((name) => Number(readFileSync(join(base, name), "utf8").trim()));
  const alive = (id: number): boolean => {
    try {
      process.kill(id, 0);
      return true;
    } catch {
      return false;
    }
  };
  cleanups.push(() => {
    for (const id of ids()) {
      try {
        process.kill(id, "SIGKILL");
      } catch (error) {
        // The filter ends by itself once the process it started has ended, so it can be gone at any moment before its own signal, and no read made before the signal says that it is still there.
        if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
      }
    }
  });
  return { repo, folder, ids, alive };
}

/** Waits until the filter and the process it started have each written their id. */
const bothStarted = (ids: () => number[]): Promise<true> => until(() => (ids().length === 2 ? true : undefined), "the ids of the filter and of the process it started", { read: ids });
/** Waits until no process of `ids` runs. */
const bothEnded = (ids: () => number[], alive: (id: number) => boolean): Promise<true> => until(() => (ids().some(alive) ? undefined : true), "the end of the filter and of the process it started", { read: () => ids().map(alive) });

describe("snapshotWorktree", () => {
  it("writes the tree of every file of a linked worktree that git does not ignore, staged, changed, untracked or deleted, and each file its index tracks, and leaves the worktree's status, its index, the refs and the index folder as they were", async () => {
    const { repo, base } = repository();
    const worktree = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "-b", "work", worktree);
    written(worktree, { "kept.txt": "kept\n", "staged.txt": "one\n", "changed.txt": "one\n", ".gitignore": "*.log\n", "tracked.log": "tracked\n" });
    git(worktree, "add", "--all");
    // A file the index tracks stays in the tree though an ignore pattern names it, as it stays in a commit.
    git(worktree, "add", "--force", "tracked.log");
    git(worktree, "commit", "--quiet", "-m", "files");
    written(worktree, { "staged.txt": "two\n", "changed.txt": "two\n", "new.txt": "새 파일\n", "owl.log": "ignored\n" });
    git(worktree, "add", "staged.txt");
    git(worktree, "rm", "--quiet", "--cached", "kept.txt");
    const folder = join(base, "snapshots");
    mkdirSync(folder);
    const before = untouched(worktree, folder);
    const tree = await snapshotWorktree(worktree, folder);
    expect(untouched(worktree, folder)).toEqual(before);
    // `kept.txt` left the index and stands on disk, so the tree holds it as the worktree does.
    expect(pathsOf(repo, tree)).toEqual([".gitignore", "README.md", "changed.txt", "kept.txt", "new.txt", "staged.txt", "tracked.log"]);
    expect(git(repo, "show", `${tree}:changed.txt`)).toBe("two\n");
    expect(git(repo, "show", `${tree}:new.txt`)).toBe("새 파일\n");
  });

  it("writes the same tree for the same files, so a turn that changed nothing shows nothing, and another tree once a file changed", async () => {
    const { repo, base } = repository();
    written(repo, { "new.txt": "one\n" });
    const folder = join(base, "snapshots");
    const first = await snapshotWorktree(repo, folder);
    expect(await snapshotWorktree(repo, folder)).toBe(first);
    written(repo, { "new.txt": "two\n" });
    const second = await snapshotWorktree(repo, folder);
    expect(second).not.toBe(first);
    expect(git(repo, "diff", "--name-only", first, second)).toBe("new.txt\n");
  });

  it("makes the index folder where it stands nowhere, and leaves no file in it", async () => {
    const { repo, base } = repository();
    const folder = join(base, "run", "snapshots");
    await snapshotWorktree(repo, folder);
    expect(readdirSync(folder)).toEqual([]);
  });

  it("writes the tree of a repository whose index git has not written yet", async () => {
    const { base } = repository();
    const fresh = join(base, "fresh");
    mkdirSync(fresh);
    git(fresh, "init", "--quiet");
    written(fresh, { "only.txt": "only\n" });
    const tree = await snapshotWorktree(fresh, join(base, "snapshots"));
    expect(pathsOf(fresh, tree)).toEqual(["only.txt"]);
    expect(git(fresh, "status", "--porcelain=v1")).toBe("?? only.txt\n");
  });

  it("ends the git under way where its signal aborts, refuses with the abort's words, and leaves no file in the index folder", async () => {
    const { repo, base } = repository();
    const folder = join(base, "snapshots");
    mkdirSync(folder);
    const held = heldGit(base, '[ "$1" = write-tree ]');
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await until(() => (held.waiting() ? true : undefined), "the held write-tree");
    ended.abort();
    await expect(writing).rejects.toThrow(/aborted/u);
    await until(() => (held.running() ? undefined : true), "the end of the held write-tree");
    expect(readdirSync(folder)).toEqual([]);
  });

  it("ends with the git under way every process git started where the signal aborts, a clean filter that does not end and the process it started among them, at SIGTERM", async () => {
    const { repo, folder, ids, alive } = hangingFilter("plain");
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await bothStarted(ids);
    expect(ids().map(alive)).toEqual([true, true]);
    const abortedAt = Date.now();
    ended.abort();
    await expect(writing).rejects.toThrow("The operation was aborted");
    // SIGTERM ended the group, before the SIGKILL that comes after the grace.
    const took = Date.now() - abortedAt;
    recordReading("the milliseconds the snapshot took to end at SIGTERM", took);
    expect(took).toBeLessThan(SNAPSHOT_END_GRACE_MS);
    await bothEnded(ids, alive);
    expect(readdirSync(folder)).toEqual([]);
  });

  it.each(["long-running", "fsmonitor"] as const)("ends with the git under way the %s command git started and the process it started, where the signal aborts", async (mode) => {
    const { repo, folder, ids, alive } = hangingFilter(mode);
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await bothStarted(ids);
    expect(ids().map(alive)).toEqual([true, true]);
    ended.abort();
    await expect(writing).rejects.toThrow("The operation was aborted");
    await bothEnded(ids, alive);
  });

  it("ends at SIGKILL, after the grace, the processes git started that ignore SIGTERM", async () => {
    const { repo, folder, ids, alive } = hangingFilter("trapped");
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await bothStarted(ids);
    const abortedAt = Date.now();
    ended.abort();
    await expect(writing).rejects.toThrow("The operation was aborted");
    expect(Date.now() - abortedAt).toBeGreaterThanOrEqual(SNAPSHOT_END_GRACE_MS - 100);
    await bothEnded(ids, alive);
  });

  it("refuses once git exited where a process git started out of git's group holds a pipe, at the SIGKILL after the grace, and leaves that process to its own", async () => {
    const { repo, folder, ids, alive } = hangingFilter("escaped");
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await bothStarted(ids);
    const abortedAt = Date.now();
    ended.abort();
    // A snapshot that waited for the pipe, which the process out of git's group holds for its sleep, is cut at the layer's case limit before it refuses.
    await expect(writing).rejects.toThrow("The operation was aborted");
    const took = Date.now() - abortedAt;
    recordReading("the milliseconds the snapshot took to refuse at the SIGKILL after the grace", took);
    expect(took).toBeGreaterThanOrEqual(SNAPSHOT_END_GRACE_MS - 100);
    // The refusal comes at the grace, and not later: a grace that ran its length twice would still refuse before the process out of git's group ends.
    expect(took).toBeLessThan(2 * SNAPSHOT_END_GRACE_MS);
    await until(() => (alive(ids()[1] ?? 0) ? undefined : true), "the end of the filter in git's group", { read: () => ids().map(alive) });
    // The filter in git's group ended; the process that left the group is out of the signal's reach, and the cleanups end it.
    expect(ids().map(alive)).toEqual([true, false]);
  });

  // A run cut short before its cleanups, at a worker's limit among them, leaves the filter and its git to the machine; the filter that waits on no child would spin a core until a person ends it (#1603).
  it("ends a filter that ignores SIGTERM on its own once the process it started ended, where no cleanup and no signal of the snapshot reached it", async () => {
    const { repo, folder, ids, alive } = hangingFilter("trapped");
    const ended = new AbortController();
    const writing = snapshotWorktree(repo, folder, ended.signal);
    await bothStarted(ids);
    const [sleep, filter] = ids();
    process.kill(sleep ?? 0, "SIGKILL");
    await until(() => (alive(filter ?? 0) ? undefined : true), "the end of the filter once the process it started ended", { read: () => ids().map(alive) });
    ended.abort();
    await writing.catch(() => undefined);
  });

  it("starts no git where the signal has aborted before the snapshot began", async () => {
    const { repo, base } = repository();
    const held = heldGit(base, "true");
    const ended = new AbortController();
    ended.abort();
    await expect(snapshotWorktree(repo, join(base, "snapshots"), ended.signal)).rejects.toThrow("The operation was aborted");
    expect(held.waiting()).toBe(false);
  });

  // The stand-in ends itself as a git that crashed, that a process of the machine ended, or that failed in silence would, printing nothing.
  it.each([
    ["a signal ended", "kill -KILL $$", "SIGKILL"],
    ["exited with a code", "exit 3", "3"],
  ])("refuses a git that %s with nothing on its error stream with a sentence that names the signal or the code", async (_, end, named) => {
    const { repo, base } = repository();
    heldGit(base, `[ "$1" = rev-parse ] && ${end}`);
    await expect(snapshotWorktree(repo, join(base, "snapshots"))).rejects.toThrow(new RegExp(`^git rev-parse ended with ${named}$`, "u"));
  });

  it("refuses with the system's words where git cannot start, and leaves no file in the index folder", async () => {
    const { repo, base } = repository();
    const folder = join(base, "snapshots");
    const path = process.env.PATH;
    // A `PATH` of one empty folder names no git.
    const empty = join(base, "no-git");
    mkdirSync(empty);
    process.env.PATH = empty;
    try {
      await expect(snapshotWorktree(repo, folder)).rejects.toThrow("spawn git ENOENT");
    } finally {
      process.env.PATH = path;
    }
    expect(readdirSync(folder)).toEqual([]);
  });

  it("refuses a worktree that is gone with a sentence that names it, and leaves no file in the index folder", async () => {
    const { base } = repository();
    const folder = join(base, "snapshots");
    mkdirSync(folder);
    const gone = join(base, "gone");
    await expect(snapshotWorktree(gone, folder)).rejects.toThrow(`The worktree ${gone} is gone, so Owlery cannot take a snapshot of it.`);
    expect(readdirSync(folder)).toEqual([]);
  });

  it("refuses with git's words where git cannot write the tree, and leaves no file in the index folder", async () => {
    const { base } = repository();
    const folder = join(base, "snapshots");
    mkdirSync(folder);
    const plain = join(base, "plain");
    mkdirSync(plain);
    git(plain, "init", "--quiet");
    git(plain, "commit", "--quiet", "--allow-empty", "-m", "empty");
    // An index git cannot read stops the add with git's own words.
    writeFileSync(join(plain, ".git", "index"), "not an index");
    await expect(snapshotWorktree(plain, folder)).rejects.toThrow(/index/u);
    expect(readdirSync(folder)).toEqual([]);
  });
});
