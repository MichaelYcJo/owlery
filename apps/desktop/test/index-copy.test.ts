// layer: process
// What the daemon's reads of a worktree's changes leave of its index
// (`src/daemon/index-copy.ts`): each read of a worktree whose index holds a
// stale stat leaves the index, its lock and a submodule's index as they were,
// the copy a diff runs on goes with the read however the read ends, and a
// copy that cannot be made fails the read. What a delete would lose and what
// an archive would keep name a change in a file the index has git pass over,
// on a copy too. What each read answers otherwise
// is its own module's file's. Each case runs git in a temporary repository.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { uncommittedPaths } from "../src/daemon/commit-reads";
import { type DiffPlace, sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { readFolder } from "../src/daemon/file-reads";
import { changeIndex } from "../src/daemon/index-acts";
import { onIndexCopy } from "../src/daemon/index-copy";
import { unmergedPaths } from "../src/daemon/merge-sides";
import { readArchive } from "../src/daemon/worktree-archive";
import { readLoss } from "../src/daemon/worktree-loss";
import type { DiffSource } from "../src/shared/protocol-diff";
import { gitThat, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const UNSTAGED: DiffSource = { kind: "unstaged" };

/** A work item's worktree on a branch of its own whose one commit added `kept.txt` and `changed.txt`, the second changed since and not staged, with the place the reads are given of it. */
async function workItem() {
  const { base, repo, root } = repository();
  const { repo: _repo, ownsBranch: _owns, ...place } = await branchedWorktree({ folder: repo, title: "Read only", root });
  writeFileSync(join(place.worktree, "changed.txt"), "one\n");
  git(place.worktree, "add", "changed.txt");
  commitFile(place.worktree, "kept.txt");
  writeFileSync(join(place.worktree, "changed.txt"), "another\n");
  return { base, repo, place: place satisfies DiffPlace, worktree: place.worktree, branch: place.branch };
}

/** The file of a folder's index. */
const indexOf = (folder: string): string => join(git(folder, "rev-parse", "--absolute-git-dir").trim(), "index");

/** Gives a tracked file another time with the same bytes, so git reads it again and writes the index it reads anew, and gives a reading of what a git that did so would change: the index's bytes, the files beside it and the refs. */
function stale(folder: string, file: string): () => unknown {
  utimesSync(join(folder, file), 1_000_000_000, 1_000_000_000);
  const index = indexOf(folder);
  return () => ({ index: readFileSync(index).toString("base64"), beside: readdirSync(join(index, "..")).sort(), refs: git(folder, "for-each-ref") });
}

/** Has the case's process keep its temporary files in a folder of the case's own, and gives the copies of an index that stand there. */
function copiesIn(base: string): () => string[] {
  const own = join(base, "tmp");
  mkdirSync(own);
  const before = process.env.TMPDIR;
  process.env.TMPDIR = own;
  cleanups.push(() => {
    if (before === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = before;
  });
  return () => readdirSync(own).filter((name) => name.startsWith("owlery-index-"));
}

/** Adds a submodule `sub` to the folder in a commit, checked out at the last commit of a repository of its own, which holds `README.md` and `more.txt`. */
function withSubmodule(folder: string): string {
  const { repo } = repository("lib");
  commitFile(repo, "more.txt");
  git(folder, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", repo, "sub");
  git(folder, "commit", "--quiet", "-m", "a submodule");
  return join(folder, "sub");
}

describe("a read of a worktree whose index holds a stale stat leaves the index as it was", () => {
  it("in each source of the Changes tab, its list and one file's hunks, and beside a lock another git holds, which stands (S1, S2)", async () => {
    const { worktree, place } = await workItem();
    writeFileSync(join(worktree, "staged.txt"), "staged\n");
    git(worktree, "add", "staged.txt");
    const head = git(worktree, "rev-parse", "HEAD").trim();
    const left = stale(worktree, "kept.txt");
    const answers = async () => {
      const read = async (source: DiffSource, path: string) => {
        const { files } = await sourceFiles(place, source);
        const body = await sourceFile(place, source, path);
        return [files.map((file) => `${file.status} ${file.path}`), body.kind === "text" ? body.hunks.flatMap(({ lines }) => lines.map(({ text }) => text)) : body.kind];
      };
      return { branch: await read({ kind: "branch" }, "changed.txt"), staged: await read({ kind: "staged" }, "staged.txt"), unstaged: await read(UNSTAGED, "changed.txt"), stale: await sourceFile(place, UNSTAGED, "kept.txt"), commit: await read({ kind: "commit", commit: head }, "kept.txt") };
    };
    const expected = {
      branch: [["added changed.txt", "added kept.txt"], ["one"]],
      staged: [["added staged.txt"], ["staged"]],
      unstaged: [["modified changed.txt"], ["one", "another"]],
      stale: { kind: "gone" },
      commit: [["added changed.txt", "added kept.txt"], ["kept.txt"]],
    };
    const before = left();
    expect(await answers()).toEqual(expected);
    expect(left()).toEqual(before);
    writeFileSync(`${indexOf(worktree)}.lock`, "another git's");
    const locked = left();
    expect(await answers()).toEqual(expected);
    expect(left()).toEqual(locked);
  });

  it("in a submodule whose own index holds the stale stat, for the source `unstaged`, for that source's read of the submodule where git's settings ask for the diff inside it, and for a folder of the Files tab (S3)", async () => {
    const { worktree, place } = await workItem();
    const left = stale(withSubmodule(worktree), "README.md");
    const before = left();
    expect((await sourceFiles(place, UNSTAGED)).files.map(({ path }) => path)).toEqual(["changed.txt"]);
    expect(left()).toEqual(before);
    writeFileSync(join(worktree, "sub", "more.txt"), "changed\n");
    git(worktree, "config", "diff.submodule", "diff");
    expect(await sourceFile(place, UNSTAGED, "sub")).toEqual({ kind: "text", hunks: [], submodule: { files: [{ path: "more.txt", status: "modified" }], count: 1, unread: [] } });
    expect(left()).toEqual(before);
    expect((await readFolder(place, "")).entries.find(({ name }) => name === "sub")).toEqual({ name: "sub", kind: "repository", ignored: false, change: "added" });
    expect(left()).toEqual(before);
  });

  it("in what a delete would lose, which names the file changed inside a submodule, and in what an archive would keep, which counts none of a submodule's files, whatever git's settings hide", async () => {
    const { base, repo, worktree, branch } = await workItem();
    const left = stale(withSubmodule(worktree), "README.md");
    const before = left();
    writeFileSync(join(worktree, "sub", "more.txt"), "changed\n");
    git(worktree, "config", "diff.ignoreSubmodules", "all");
    expect((await readLoss(repo, branch, worktree)).uncommitted).toEqual(["changed.txt", "sub/more.txt"]);
    expect((await readArchive(repo, worktree, { store: join(base, "store"), sizes: false })).kept).toMatchObject({ changed: 1, untracked: 0 });
    expect(left()).toEqual(before);
  });

  it("in a stage of a hunk the file no longer holds, which is refused (S4)", async () => {
    const { worktree, place } = await workItem();
    const body = await sourceFile(place, UNSTAGED, "changed.txt");
    if (body.kind !== "text") throw new Error(`changed.txt reads as ${body.kind}`);
    writeFileSync(join(worktree, "changed.txt"), "one\n");
    const left = stale(worktree, "changed.txt");
    const before = left();
    await expect(changeIndex(worktree, "stage", "changed.txt", body.hunks[0]!)).rejects.toThrow("no longer holds that hunk");
    expect(left()).toEqual(before);
  });

  it("in the paths a merge left unmerged (S4)", async () => {
    const { repo } = repository();
    commitFile(repo, "kept.txt");
    git(repo, "checkout", "--quiet", "-b", "side");
    for (const [branch, text] of [["side", "side\n"], ["main", "main\n"]] as const) {
      git(repo, "checkout", "--quiet", branch);
      writeFileSync(join(repo, "README.md"), text);
      git(repo, "commit", "--quiet", "-am", text);
    }
    expect(() => git(repo, "merge", "--quiet", "side")).toThrow();
    const left = stale(repo, "kept.txt");
    const before = left();
    expect(await unmergedPaths(repo)).toEqual(["README.md"]);
    expect(left()).toEqual(before);
  });

  it("in the paths no commit holds, in what a delete would lose and in what an archive would keep (S4)", async () => {
    const { base, repo, worktree, branch } = await workItem();
    const left = stale(worktree, "kept.txt");
    const before = left();
    expect(await uncommittedPaths(worktree)).toEqual(["changed.txt"]);
    expect(left()).toEqual(before);
    expect((await readLoss(repo, branch, worktree)).uncommitted).toEqual(["changed.txt"]);
    expect(left()).toEqual(before);
    expect((await readArchive(repo, worktree, { store: join(base, "store"), sizes: false })).kept).toMatchObject({ changed: 1, untracked: 0 });
    expect(left()).toEqual(before);
  });
});

describe("a file the index has git pass over", () => {
  /** What a delete would lose of the work item's tracked files, and how many changed and deleted ones an archive would keep. */
  const named = async ({ base, repo, worktree, branch }: Awaited<ReturnType<typeof workItem>>) => {
    const { changed, deleted } = (await readArchive(repo, worktree, { store: join(base, "store"), sizes: false })).kept;
    return { lost: (await readLoss(repo, branch, worktree)).uncommitted, changed, deleted };
  };

  it("is named where it changed or is gone, and not where it did not change or a checkout in part left it out, and leaves the index and its folder as they were, where git's settings split an index too", async () => {
    const made = await workItem();
    const { base, worktree } = made;
    for (const name of ["assumed.txt", "assumed-gone.txt", "assumed-same.txt", "skipped.txt", "skipped-out.txt", "both.txt"]) commitFile(worktree, name);
    git(worktree, "update-index", "--assume-unchanged", "assumed.txt", "assumed-gone.txt", "assumed-same.txt", "both.txt");
    git(worktree, "update-index", "--skip-worktree", "skipped.txt", "skipped-out.txt", "both.txt");
    for (const name of ["assumed.txt", "skipped.txt", "both.txt"]) writeFileSync(join(worktree, name), "a person's\n");
    for (const name of ["assumed-gone.txt", "skipped-out.txt"]) rmSync(join(worktree, name));
    expect(git(worktree, "status", "--porcelain")).toBe(" M changed.txt\n");
    git(worktree, "config", "core.splitIndex", "true");
    const copies = copiesIn(base);
    const before = stale(worktree, "kept.txt");
    const stood = before();
    expect(await named(made)).toEqual({ lost: ["assumed-gone.txt", "assumed.txt", "both.txt", "changed.txt", "skipped.txt"], changed: 4, deleted: 1 });
    expect(before()).toEqual(stood);
    expect(copies()).toEqual([]);
  });

  it("is named after more than a thousand others that a checkout in part left out", async () => {
    const made = await workItem();
    const { worktree } = made;
    const many = Array.from({ length: 1001 }, (_, at) => `many/${String(at).padStart(4, "0")}.txt`);
    mkdirSync(join(worktree, "many"));
    for (const path of many) writeFileSync(join(worktree, path), "");
    git(worktree, "add", "many");
    git(worktree, "commit", "--quiet", "-m", "many");
    git(worktree, "update-index", "--skip-worktree", ...many);
    rmSync(join(worktree, "many"), { recursive: true });
    mkdirSync(join(worktree, "many"));
    writeFileSync(join(worktree, "many", "1000.txt"), "a person's\n");
    expect(await named(made)).toEqual({ lost: ["changed.txt", "many/1000.txt"], changed: 2, deleted: 0 });
  });

  it("is named where the index marks it as one the monitor of files saw no change in", async () => {
    const made = await workItem();
    const { worktree } = made;
    git(worktree, "config", "core.fsmonitor", "true");
    cleanups.push(() => void spawnSync("git", ["fsmonitor--daemon", "stop"], { cwd: worktree }));
    git(worktree, "fsmonitor--daemon", "start");
    writeFileSync(join(worktree, "kept.txt"), "a person's\n");
    // The first answer of the monitor names every file, and the mark holds from the next on.
    expect(git(worktree, "status", "--porcelain")).toContain(" M kept.txt\n");
    git(worktree, "update-index", "--fsmonitor-valid", "kept.txt");
    expect(git(worktree, "status", "--porcelain")).toBe(" M changed.txt\n");
    expect(await named(made)).toEqual({ lost: ["changed.txt", "kept.txt"], changed: 2, deleted: 0 });
  });

  it("fails the read where no copy can be made, and where the index passes over nothing the read makes none", async () => {
    const made = await workItem();
    const { base, worktree } = made;
    const before = process.env.TMPDIR;
    cleanups.push(() => (before === undefined ? delete process.env.TMPDIR : (process.env.TMPDIR = before)));
    process.env.TMPDIR = join(base, "none");
    expect(await named(made)).toEqual({ lost: ["changed.txt"], changed: 1, deleted: 0 });
    git(worktree, "update-index", "--skip-worktree", "kept.txt");
    await expect(named(made)).rejects.toThrow("could not make the copy: ENOENT");
  });
});

describe("the copy of an index", () => {
  it("takes the second the index was written in, so git reads a file changed in that second by its text, and is gone once the read ended or threw", async () => {
    const { base, worktree } = await workItem();
    const copies = copiesIn(base);
    const own = indexOf(worktree);
    utimesSync(own, 1_700_000_000.5, 1_700_000_000.5);
    const given = await onIndexCopy(worktree, (env) => {
      const index = env.GIT_INDEX_FILE ?? "";
      return Promise.resolve({ same: readFileSync(index).equals(readFileSync(own)), apart: index !== own, written: statSync(index).mtimeMs, standing: copies().length, locks: env.GIT_OPTIONAL_LOCKS });
    });
    expect(given).toEqual({ same: true, apart: true, written: 1_700_000_000_000, standing: 1, locks: "0" });
    expect(copies()).toEqual([]);
    await expect(onIndexCopy(worktree, () => Promise.reject(new Error("the read failed")))).rejects.toThrow("the read failed");
    expect(copies()).toEqual([]);
  });

  it("stands while git is at work and is gone once the limit ended that git", async () => {
    const { base, worktree, place } = await workItem();
    const copies = copiesIn(base);
    stale(worktree, "kept.txt");
    const diff = gitThat(cleanups, base, `case " $* " in *" diff "*" --raw "*) true ;; *) false ;; esac`, "hang");
    setGitLimit(SHORT_LIMIT_MS);
    const read = sourceFiles(place, UNSTAGED).then(() => "answered", (error: Error) => error.message);
    await until(() => (diff.hung().length === 1 ? true : undefined), "the diff that hangs");
    expect(copies()).toHaveLength(1);
    expect(await read).toBe(notEnded("diff"));
    expect(copies()).toEqual([]);
    expect(await diff.ended()).toBe(1);
  });

  it.each([
    ["the list of the untracked files", "*' --exclude-standard -z '*"],
    ["the list of the ignored files", "*' --ignored '*"],
  ])("is gone by the answer of a folder's read that failed at %s while the diff was at work", async (_what, failing) => {
    const { base, place } = await workItem();
    const copies = copiesIn(base);
    const [bin, begun, failed] = ["bin", "diff-begun", "list-failed"].map((name) => join(base, name)) as [string, string, string];
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    cleanups.push(() => (process.env.PATH = path));
    // The list fails once the diff is at work, and the diff goes on for a time after it.
    const wait = (file: string): string => `while [ ! -e '${file}' ] && [ -e "$0" ]; do sleep 0.02; done`;
    standIn(join(bin, "git"), `case " $* " in\n*' diff '*) touch '${begun}'; ${wait(failed)}; sleep 0.3 ;;\n*' ls-files '*) case " $* " in ${failing}) ${wait(begun)}; touch '${failed}'; echo 'no list' >&2; exit 1 ;; esac ;;\nesac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    await expect(readFolder(place, "")).rejects.toThrow("no list");
    expect(existsSync(begun)).toBe(true);
    expect(copies()).toEqual([]);
  });

  it("fails the read with why where the index stands and cannot be copied, and reads a worktree with no index file as git reads it (S10)", async () => {
    const { base, worktree, place } = await workItem();
    const copies = copiesIn(base);
    const own = indexOf(worktree);
    chmodSync(own, 0o000);
    const why = `Owlery reads the changes of the worktree ${worktree} on a copy of its index, and could not make the copy: EACCES`;
    await expect(sourceFiles(place, UNSTAGED)).rejects.toThrow(why);
    expect(copies()).toEqual([]);
    chmodSync(own, 0o644);
    git(worktree, "rm", "--quiet", "-r", "--cached", ".");
    const none = (await sourceFiles(place, UNSTAGED)).files;
    expect(none.map(({ path, status }) => `${status} ${path}`)).toEqual(["added README.md", "added changed.txt", "added kept.txt"]);
    // The file goes with the entries: git reads a missing index as an empty one.
    rmSync(own);
    expect((await sourceFiles(place, UNSTAGED)).files).toEqual(none);
    // A folder that cannot be made for the copy fails the read too.
    process.env.TMPDIR = join(base, "none");
    await expect(sourceFiles(place, UNSTAGED)).rejects.toThrow("could not make the copy: ENOENT");
  });
});
