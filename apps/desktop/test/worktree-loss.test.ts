// layer: process
// What a delete of a work item would lose, and the removal
// (`src/daemon/worktree-loss.ts`): the commits, the changes and the files
// named before a delete, why one cannot run, and the removal of the
// worktree and the branch. Each case runs git in a temporary repository or
// clone.
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { branchHead } from "../src/daemon/branch-since-base";
import { readLoss, removeBranch, removeWorktree } from "../src/daemon/worktree-loss";
import { createWorktree } from "../src/daemon/worktrees";
import { losesWork } from "../src/shared/protocol-work-item";
import { at, hangingHook, hangingProgram, NOT_ENDED, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git } from "./repositories";
import { cleanups, clone, commitOf, repository, upstreamOf, worktrees } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("what a delete would lose", () => {
  /** A work item's branch and worktree in a clone, with `.env` and `node_modules/` ignored by a commit of the branch, which the branch `keeps` holds too. */
  async function workItem(made: { repo: string; root: string }) {
    const place = await branchedWorktree({ folder: made.repo, title: "Lose", root: made.root });
    writeFileSync(join(place.worktree, ".gitignore"), ".env\nnode_modules/\n");
    git(place.worktree, "add", ".gitignore");
    git(place.worktree, "commit", "--quiet", "-m", "ignore the environment");
    git(made.repo, "branch", "keeps", place.branch);
    return place;
  }
  const short = (repo: string, commit: string): string => git(repo, "rev-parse", "--short", commit).trim();
  const NOTHING = { archive: null, commits: [], commitCount: 0, uncommitted: [], uncommittedCount: 0, untracked: [], untrackedCount: 0, ignored: [], ignoredCount: 0, submodules: [], submoduleCount: 0, blocked: null, unreachable: false };

  it("names the branch, the folder, the one commit no other branch holds, the changed tracked file, the untracked file by its own path and the ignored file and folder; no commit once the branch is pushed or a tag holds it; and the commit of the worktree's detached HEAD", async () => {
    const made = clone();
    const { branch, worktree } = await workItem(made);
    const second = commitFile(worktree, "second.txt");
    writeFileSync(join(worktree, "README.md"), "changed and not committed\n");
    mkdirSync(join(worktree, "newdir", "deep"), { recursive: true });
    writeFileSync(join(worktree, "newdir", "deep", "u.txt"), "untracked\n");
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    mkdirSync(join(worktree, "node_modules", "left-pad"), { recursive: true });
    writeFileSync(join(worktree, "node_modules", "left-pad", "index.js"), "\n");
    const files = { uncommitted: ["README.md"], uncommittedCount: 1, untracked: ["newdir/deep/u.txt"], untrackedCount: 1, ignored: [".env", "node_modules/"], ignoredCount: 2 };
    const loss = await readLoss(made.repo, branch, worktree);
    expect(loss).toEqual({ ...NOTHING, branch, worktree, commits: [{ hash: short(made.repo, second), subject: "add second.txt" }], commitCount: 1, ...files, stamp: loss.stamp });
    expect(loss.stamp).not.toBe("");
    // A tag on the branch's head holds its commits, and so does the remote's branch as the clone holds it after a push with no upstream.
    git(made.repo, "tag", "kept", branch);
    const tagged = await readLoss(made.repo, branch, worktree);
    expect(tagged).toMatchObject({ commits: [], commitCount: 0, ...files });
    // The branch's head did not move, and the loss is another.
    expect(tagged.stamp).not.toBe(loss.stamp);
    // The copies of what was written in its merges that were taken back join the untracked files, and a further one is another loss.
    const copied = await readLoss(made.repo, branch, worktree, null, ["taken-back/7/1/files/c.txt"]);
    expect(copied).toMatchObject({ ...files, untracked: ["newdir/deep/u.txt", "taken-back/7/1/files/c.txt"], untrackedCount: 2 });
    expect(new Set([tagged, copied, await readLoss(made.repo, branch, worktree, null, ["taken-back/7/2/files/c.txt"])].map(({ stamp }) => stamp)).size).toBe(3);
    git(made.repo, "tag", "-d", "kept");
    expect((await readLoss(made.repo, branch, worktree)).commitCount).toBe(1);
    git(made.repo, "push", "--quiet", "origin", branch);
    expect(upstreamOf(made.repo, branch)).toBe("");
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ branch, worktree, commits: [], commitCount: 0, ...files });
    // A commit on a detached HEAD of the worktree is on no branch at all.
    git(worktree, "checkout", "--quiet", "--detach");
    git(worktree, "commit", "--quiet", "--allow-empty", "-m", "on no branch");
    const detached = commitOf(worktree, "HEAD");
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ branch, worktree, commits: [{ hash: short(made.repo, detached), subject: "on no branch" }], commitCount: 1 });
  });

  it("names no branch where the delete removes none: the commits of a worktree with no branch are those its HEAD holds and nothing else holds, a branch the delete leaves holds its own, and no other worktree's checkout blocks it, one with no branch either", async () => {
    const made = repository();
    const { branch, worktree } = await workItem(made);
    commitFile(worktree, "second.txt");
    const detached = join(made.root, "detached");
    const other = join(made.root, "other");
    for (const folder of [detached, other]) git(made.repo, "worktree", "add", "--quiet", "--detach", folder, "main");
    const lone = commitFile(detached, "lone.txt");
    const loss = await readLoss(made.repo, null, detached);
    expect(loss).toEqual({ ...NOTHING, branch: null, worktree: detached, commits: [{ hash: short(made.repo, lone), subject: "add lone.txt" }], commitCount: 1, stamp: loss.stamp });
    // The work item's own branch stays, and holds the commit its worktree made.
    expect(await readLoss(made.repo, null, worktree)).toMatchObject({ ...NOTHING, branch: null, worktree });
    git(worktree, "checkout", "--quiet", "--detach");
    git(made.repo, "checkout", "--quiet", branch);
    expect(await readLoss(made.repo, null, worktree)).toMatchObject({ ...NOTHING, branch: null, worktree });
  });

  it("says why a delete cannot run: the branch is checked out in the repository's own checkout, or the worktree is locked", async () => {
    const made = repository();
    const { branch, worktree } = await workItem(made);
    const free = await readLoss(made.repo, branch, worktree);
    expect(free.blocked).toBeNull();
    git(made.repo, "worktree", "lock", worktree);
    const locked = await readLoss(made.repo, branch, worktree);
    expect(locked.blocked).toBe(`The worktree ${worktree} is locked, so git does not remove it.`);
    expect(locked.stamp).not.toBe(free.stamp);
    git(made.repo, "worktree", "unlock", worktree);
    git(worktree, "checkout", "--quiet", "--detach");
    git(made.repo, "checkout", "--quiet", branch);
    expect((await readLoss(made.repo, branch, worktree)).blocked).toBe(`The branch ${branch} is checked out in ${made.repo}, so it cannot be deleted.`);
  });

  it("gives a stamp that stays while nothing changes and differs after a commit, after a new untracked file, and for an entry the lists leave out; each list holds 500 entries beside the count of them all", async () => {
    const made = repository();
    const { branch, worktree } = await workItem(made);
    const stamps = [(await readLoss(made.repo, branch, worktree)).stamp, (await readLoss(made.repo, branch, worktree)).stamp];
    expect(stamps[0]).toBe(stamps[1]);
    commitFile(worktree, "second.txt");
    stamps.push((await readLoss(made.repo, branch, worktree)).stamp);
    for (let n = 0; n < 501; n++) writeFileSync(join(worktree, `u${String(n).padStart(3, "0")}.txt`), "");
    const many = await readLoss(made.repo, branch, worktree);
    expect([many.untracked.length, many.untracked[0], many.untracked[499], many.untrackedCount]).toEqual([500, "u000.txt", "u499.txt", 501]);
    stamps.push(many.stamp);
    // The 502nd file is one the list does not carry.
    writeFileSync(join(worktree, "u501.txt"), "");
    const more = await readLoss(made.repo, branch, worktree);
    expect([more.untracked, more.untrackedCount]).toEqual([many.untracked, 502]);
    stamps.push(more.stamp);
    // An ignored file is of the loss too.
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    stamps.push((await readLoss(made.repo, branch, worktree)).stamp);
    expect(new Set(stamps).size).toBe(5);
  });

  it("says of a folder git cannot open that Owlery did not look inside it, which counts as work the delete loses, and names its files once git can open it", async () => {
    const made = repository();
    const { branch, worktree } = await workItem(made);
    const closed = join(worktree, "closed");
    mkdirSync(closed);
    writeFileSync(join(closed, "notes.txt"), "kept nowhere\n");
    const open = await readLoss(made.repo, branch, worktree);
    expect([open.uncommitted, open.untracked]).toEqual([[], ["closed/notes.txt"]]);
    chmodSync(closed, 0o000);
    cleanups.push(() => existsSync(closed) && chmodSync(closed, 0o755));
    const shut = await readLoss(made.repo, branch, worktree);
    expect([shut.uncommitted, shut.uncommittedCount, shut.untracked]).toEqual([["Owlery did not look inside closed: Permission denied."], 1, []]);
    expect([losesWork(shut), shut.stamp === open.stamp]).toEqual([true, false]);
    // An empty folder is in no list of git's, so its closing alone gives another stamp.
    const empty = join(worktree, "empty");
    mkdirSync(empty);
    const before = await readLoss(made.repo, branch, worktree);
    expect(before).toEqual(shut);
    chmodSync(empty, 0o000);
    cleanups.push(() => existsSync(empty) && chmodSync(empty, 0o755));
    const after = await readLoss(made.repo, branch, worktree);
    expect([after.uncommittedCount, after.stamp === before.stamp]).toEqual([2, false]);
  });

  it("names no branch that is gone, names a folder removed by hand while git still lists it, names no folder git lists no worktree at, though one stands there, and says where git reads nothing in the repository's folder", async () => {
    const made = repository();
    const { branch, worktree } = await workItem(made);
    rmSync(worktree, { recursive: true });
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ ...NOTHING, branch, worktree });
    git(made.repo, "worktree", "prune");
    mkdirSync(worktree);
    writeFileSync(join(worktree, "left.txt"), "no worktree of git's\n");
    // The folder is inside no worktree now, and git is not asked about it: it would answer for a repository the folder happens to be inside.
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ ...NOTHING, branch, worktree: null });
    git(made.repo, "branch", "-D", branch);
    expect(await readLoss(made.repo, branch, worktree)).toMatchObject({ ...NOTHING, branch: null, worktree: null });
    // The main checkout is no worktree a delete removes, whatever a work item's entry says.
    expect((await readLoss(made.repo, "main", made.repo)).worktree).toBeNull();
    rmSync(made.repo, { recursive: true });
    const gone = await readLoss(made.repo, branch, worktree);
    expect(gone).toEqual({ ...NOTHING, branch: null, worktree: null, unreachable: true, stamp: gone.stamp });
  });
});

describe("removing a work item's worktree and branch", () => {
  it("removes a worktree that holds nothing but ignored files without the force, refuses one with an untracked file in git's own words and leaves it whole, and removes it with the force", async () => {
    const made = repository();
    const first = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    const second = await branchedWorktree({ folder: made.repo, title: "Second", root: made.root });
    writeFileSync(join(first.worktree, ".gitignore"), ".env\n");
    git(first.worktree, "add", ".gitignore");
    git(first.worktree, "commit", "--quiet", "-m", "ignore the environment");
    writeFileSync(join(first.worktree, ".env"), "SECRET=1\n");
    await removeWorktree(made.repo, first.worktree, false);
    expect([existsSync(first.worktree), Object.keys(worktrees(made.repo))]).toEqual([false, [made.repo, second.worktree]]);
    // The branch stays until it is removed by its own command.
    expect(await branchHead(made.repo, first.branch)).not.toBeNull();
    writeFileSync(join(second.worktree, "untracked.txt"), "kept\n");
    await expect(removeWorktree(made.repo, second.worktree, false)).rejects.toThrow("contains modified or untracked files, use --force to delete it");
    expect([readdirSync(second.worktree).sort(), Object.keys(worktrees(made.repo))]).toEqual([[".git", "README.md", "untracked.txt"], [made.repo, second.worktree]]);
    await removeWorktree(made.repo, second.worktree, true);
    expect([existsSync(second.worktree), Object.keys(worktrees(made.repo)), existsSync(made.root)]).toEqual([false, [made.repo], true]);
  });

  it("takes a worktree whose folder was removed by hand off git's list, and removes nothing where git lists no linked worktree at the folder: a folder that is no worktree's, and the main checkout", async () => {
    const made = repository();
    const { worktree } = await createWorktree({ folder: made.repo, title: "First", root: made.root });
    rmSync(worktree, { recursive: true });
    await removeWorktree(made.repo, worktree, false);
    expect(Object.keys(worktrees(made.repo))).toEqual([made.repo]);
    mkdirSync(worktree);
    writeFileSync(join(worktree, "left.txt"), "no worktree of git's\n");
    await removeWorktree(made.repo, worktree, true);
    await removeWorktree(made.repo, made.repo, true);
    expect([readdirSync(worktree), existsSync(join(made.repo, "README.md"))]).toEqual([["left.txt"], true]);
  });

  it("finds a worktree whose folder a work item names through a link, as git lists it by the folder the link leads to", async () => {
    const made = repository();
    mkdirSync(made.root);
    const link = join(made.base, "linked-root");
    symlinkSync(made.root, link);
    const { branch, worktree } = await branchedWorktree({ folder: made.repo, title: "First", root: link });
    expect(worktree.startsWith(link)).toBe(true);
    expect((await readLoss(made.repo, branch, worktree)).worktree).not.toBeNull();
    await removeWorktree(made.repo, worktree, false);
    expect([existsSync(worktree), Object.keys(worktrees(made.repo))]).toEqual([false, [made.repo]]);
  });

  describe("which git does not end", () => {
    /** A worktree with an ignored folder, and a file system monitor that does `body` in it and hangs, until `gone` takes it away. The check of a removal without the force asks the monitor there; git asks it in the main checkout before that, where it does neither. */
    async function held(body: string) {
      const made = repository();
      const { worktree } = await createWorktree({ folder: made.repo, title: "First", root: made.root });
      writeFileSync(join(made.repo, ".git", "info", "exclude"), "node_modules/\n");
      mkdirSync(join(worktree, "node_modules", "deep"), { recursive: true });
      writeFileSync(join(worktree, "node_modules", "deep", "index.js"), "\n");
      const here = `[ "$PWD" = '${worktree}' ]`;
      const monitor = hangingProgram(cleanups, join(made.base, "monitor"), join(made.base, "hung.txt"), { when: here, body: `if ${here}; then ${body}; fi` });
      git(made.repo, "config", "core.fsmonitor", join(made.base, "monitor"));
      setGitLimit(SHORT_LIMIT_MS);
      return { ...made, worktree, monitor, gone: () => git(made.repo, "config", "--unset", "core.fsmonitor") };
    }
    const SAID = notEnded("worktree remove");

    it("is refused with the command and the limit alone where git had deleted nothing, and the worktree stands whole (B1)", async () => {
      const { repo, worktree, monitor, gone } = await held(":");
      await expect(removeWorktree(repo, worktree, false)).rejects.toThrow(new Error(SAID));
      expect(await monitor.ended()).toBe(1);
      gone();
      expect([git(worktree, "status", "--porcelain"), existsSync(join(worktree, "node_modules", "deep", "index.js"))]).toEqual(["", true]);
    });

    it("says that a part of the folder may be gone where one is, at any depth and with its `.git` file, and git reads the folder again and removes it at the next call (B3)", async () => {
      const deep = await held("rm node_modules/deep/index.js");
      await expect(removeWorktree(deep.repo, deep.worktree, false)).rejects.toThrow(new Error(`${SAID}. A part of the folder ${deep.worktree} may be gone, and git still lists it as a worktree.`));
      const { repo, worktree, gone } = await held("rm -r .git node_modules");
      await expect(removeWorktree(repo, worktree, false)).rejects.toThrow(new Error(`${SAID}. A part of the folder ${worktree} may be gone, and git still lists it as a worktree.`));
      expect(git(worktree, "rev-parse", "--show-toplevel").trim()).toBe(worktree);
      gone();
      await removeWorktree(repo, worktree, false);
      expect([existsSync(worktree), Object.keys(worktrees(repo))]).toEqual([false, [repo]]);
    });

    it("says git's words too where the folder that is left cannot be given its `.git` file again", async () => {
      const { repo, worktree } = await held("rm .git; chmod 555 .");
      cleanups.push(() => chmodSync(worktree, 0o755));
      await expect(removeWorktree(repo, worktree, false)).rejects.toThrow(/may be gone, and git still lists it as a worktree\. Git could not repair the worktree that is left: .*Permission denied/su);
    });

    it("says that the folder is gone where git still lists it, and is carried out where neither stands", async () => {
      const { repo, worktree } = await held('rm -r "$PWD"');
      await expect(removeWorktree(repo, worktree, false)).rejects.toThrow(new Error(`${SAID}. The folder ${worktree} is gone, and git still lists it as a worktree.`));
      const over = await held('own=$(git rev-parse --absolute-git-dir); rm -r "$PWD" "$own"');
      await removeWorktree(over.repo, over.worktree, false);
      expect([await over.monitor.ended(), Object.keys(worktrees(over.repo))]).toEqual([1, [over.repo]]);
    });
  });

  it("removes the local branch though no other branch holds its commit, leaves the remote's branch of its name and every other ref, and does nothing for a branch that is gone", async () => {
    const made = clone();
    const { branch, worktree } = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    commitFile(worktree, "work.txt");
    git(made.repo, "push", "--quiet", "origin", branch);
    commitFile(worktree, "later.txt");
    await removeWorktree(made.repo, worktree, false);
    const refs = (): string[] => git(made.repo, "for-each-ref", "--format=%(refname) %(objectname)").split("\n").filter((line) => line !== "");
    const before = refs();
    const remote = git(made.origin, "for-each-ref");
    await removeBranch(made.repo, branch);
    expect(refs()).toEqual(before.filter((line) => !line.startsWith(`refs/heads/${branch} `)));
    expect(before.some((line) => line.startsWith(`refs/remotes/origin/${branch} `))).toBe(true);
    expect(git(made.origin, "for-each-ref")).toBe(remote);
    expect(await removeBranch(made.repo, branch)).toBeNull();
    expect(refs()).toEqual(before.filter((line) => !line.startsWith(`refs/heads/${branch} `)));
  });

  it("ends git at the limit where a hook of the repository holds a removal: it refuses where the branch stands, and says that the branch is gone where git had taken it away (A7)", async () => {
    const { repo } = repository();
    for (const name of ["stands", "gone"]) git(repo, "branch", "--quiet", name);
    const { ended } = hangingHook(cleanups, repo, `{ ${at("preparing", "refs/heads/stands")}; } || { ${at("committed", "refs/heads/gone")}; }`);
    await expect(removeBranch(repo, "stands", SHORT_LIMIT_MS)).rejects.toThrow(NOT_ENDED);
    expect(await removeBranch(repo, "gone", SHORT_LIMIT_MS)).toBe(`The branch gone is gone, but git did not say that it finished: ${NOT_ENDED}.`);
    expect(git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["main", "stands"]);
    expect(await ended()).toBe(2);
  });

  it("does not begin where the signal of the daemon's close fired before its turn, and the branch stands (E5)", async () => {
    const { repo } = repository();
    git(repo, "branch", "--quiet", "stands");
    await expect(removeBranch(repo, "stands", undefined, { ended: AbortSignal.abort() })).rejects.toThrow(/^git branch was ended as Owlery's daemon closed$/u);
    expect(git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["main", "stands"]);
  });
});
