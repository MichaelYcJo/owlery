// layer: process
// What of a work item's worktree no review read
// (`src/daemon/unread-work.ts`, #2086): which commit a round or an inspection
// read last, what of the worktree differs from it, by whichever way a
// session hides it, and what the daemon's reads of the files git ignores came
// to. Each case reads a linked worktree of a temporary repository. What an
// act does by the answer is `pull-request-push.test.ts`'s.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ignoredSays } from "../src/daemon/gate-where";
import { fetchCommit } from "../src/daemon/github";
import type { IgnoredSaid } from "../src/daemon/ignored-reads";
import { type RemoteAsks, allRead, unreadWork } from "../src/daemon/unread-work";
import { commitInspection, commitVerdict, roundRecord } from "./chain-roles";
import { bareRemote } from "./chain-run";
import { commitAll, DIRECTORY, HEADING, head, NAME, write } from "./chain-work-item";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { adds, initializes, library, SUB } from "./submodule-worktrees";
import { withEnvironment } from "./with-environment";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const BRANCH = "feat/item";
const NOTHING: IgnoredSaid = { folders: [], unread: [], read: true };
/** What the cases' remote, a folder of the disk, is asked with. */
const ASKS: RemoteAsks = { env: process.env as Record<string, string>, limitMs: 60_000 };

/** The linked worktree of a repository on a branch whose work changed `a.txt`, before any review where `reviewed` is false and cleared by an inspection otherwise, and what no review read of it. `main` tracks `a.txt`, `b.txt` and `.gitignore`, which ignores `local/`. */
function item({ reviewed = true, before = () => undefined }: { reviewed?: boolean; before?: (repo: string) => void } = {}) {
  const made = repository();
  for (const name of ["a.txt", "b.txt"]) write(made.repo, name, `${name}\n`);
  write(made.repo, ".gitignore", "local/\n");
  commitAll(made.repo, "chore: the files");
  before(made.repo);
  const worktree = join(made.base, "item");
  git(made.repo, "worktree", "add", "--quiet", "-b", BRANCH, worktree);
  const baseCommit = head(worktree);
  write(worktree, "a.txt", "the work\n");
  commitAll(worktree, "feat: the work");
  const read = reviewed ? commitInspection(worktree, { workItem: NAME, branch: BRANCH, base: baseCommit }) : null;
  const unread = (said = NOTHING, directory: string | null = join(worktree, DIRECTORY)) => unreadWork({ worktree, directory, head: head(worktree), baseBranch: "main", baseCommit }, said, ASKS);
  return { ...made, worktree, baseCommit, read, unread };
}

/** A commit of what stands on the disk of the worktree, which neither its branch nor its index comes to hold. */
function commitOnDisk(worktree: string): string {
  const index = { GIT_INDEX_FILE: join(worktree, "..", "index of the disk") };
  const tree = withEnvironment(index, () => (git(worktree, "add", "--all"), git(worktree, "write-tree"))).trim();
  return git(worktree, "commit-tree", "-m", "on the disk", tree).trim();
}

describe("what no review read of a worktree", () => {
  it("is nothing where the worktree stands as the inspection read it, with the records committed since, an ignored file no stage changed and a file of no other time", async () => {
    const on = item();
    write(on.worktree, "local/mine.txt", "the person's\n");
    write(on.worktree, `${DIRECTORY}/decisions.md`, "# Decisions\n");
    commitAll(on.worktree, "chore: record that the person took step 1");
    write(on.worktree, "a.txt", "the work\n");
    const unread = await on.unread();
    expect([unread, allRead(unread)]).toEqual([{ paths: [], since: "the inspection", baseUnread: "", ignored: "" }, true]);
  });

  it("is each file that changed since, in text order, with the review that read last", async () => {
    const on = item();
    write(on.worktree, "z/new.txt", "new\n");
    write(on.worktree, "b.txt", "changed\n");
    rmSync(join(on.worktree, "a.txt"));
    write(on.worktree, "committed.txt", "a later commit\n");
    git(on.worktree, "add", "committed.txt");
    git(on.worktree, "commit", "--quiet", "-m", "feat: a later commit");
    write(on.worktree, `${DIRECTORY}/check.sh`, "no record\n");
    const unread = await on.unread();
    expect([unread, allRead(unread)]).toEqual([{ paths: [`${DIRECTORY}/check.sh`, "a.txt", "b.txt", "committed.txt", "z/new.txt"].sort(), since: "the inspection", baseUnread: "", ignored: "" }, false]);
    // The worktree's own index stands as it stood.
    expect(git(on.worktree, "diff", "--cached", "--name-only")).toBe("");
  });

  it("is a file the index was told to pass over, and one git ignores that was added all the same", async () => {
    const on = item();
    git(on.worktree, "update-index", "--assume-unchanged", "a.txt");
    git(on.worktree, "update-index", "--skip-worktree", "b.txt");
    for (const name of ["a.txt", "b.txt"]) write(on.worktree, name, "hidden\n");
    expect(git(on.worktree, "status", "--porcelain")).toBe("");
    write(on.worktree, "local/added.sh", "added\n");
    git(on.worktree, "add", "--force", "local/added.sh");
    expect((await on.unread()).paths).toEqual(["a.txt", "b.txt", "local/added.sh"]);
  });

  it("is no file a checkout in part leaves out", async () => {
    const on = item();
    git(on.worktree, "sparse-checkout", "set", "--no-cone", "/*", "!/b.txt");
    expect((await on.unread()).paths).toEqual([]);
    write(on.worktree, "b.txt", "written there\n");
    expect((await on.unread()).paths).toEqual(["b.txt"]);
  });

  it("is a file that changed inside a submodule", async () => {
    const from = library(cleanups);
    const on = item({ before: (repo) => adds(repo, from) });
    initializes(on.worktree);
    expect((await on.unread()).paths).toEqual([]);
    write(join(on.worktree, SUB), "new.txt", "inside\n");
    expect((await on.unread()).paths).toEqual([`${SUB}/new.txt`]);
  });

  it("is a file of a submodule whose change its index or a ref of it hides, and none a checkout in part leaves out", async () => {
    const from = library(cleanups);
    const on = item({ before: (repo) => adds(repo, from) });
    initializes(on.worktree);
    const sub = join(on.worktree, SUB);
    git(sub, "sparse-checkout", "set", "--no-cone", "/*", "!/filtered.txt");
    expect((await on.unread()).paths).toEqual([]);
    write(sub, "a.txt", "inside\n");
    git(sub, "update-index", "--assume-unchanged", "a.txt");
    expect(git(sub, "status", "--porcelain")).toBe("");
    expect((await on.unread()).paths).toEqual([`${SUB}/a.txt`]);
    git(sub, "update-index", "--no-assume-unchanged", "a.txt");
    git(sub, "add", "a.txt");
    git(sub, "replace", "HEAD", git(sub, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit-tree", "-m", "planted", git(sub, "write-tree").trim()).trim());
    expect(git(sub, "status", "--porcelain")).toBe("");
    expect((await on.unread()).paths).toEqual([`${SUB}/a.txt`]);
  });

  it("is what a session put into the folder of a submodule that is not initialized, which git names nowhere, also where it stands in another", async () => {
    const [from, inner] = [library(cleanups), library(cleanups)];
    adds(from, inner, "inner");
    const on = item({ before: (repo) => adds(repo, from) });
    write(join(on.worktree, SUB), "hook.sh", "inside\n");
    expect(git(on.worktree, "status", "--porcelain")).toBe("");
    expect((await on.unread()).paths).toEqual([`${SUB}/`]);
    rmSync(join(on.worktree, SUB, "hook.sh"));
    git(on.worktree, "-c", "protocol.file.allow=always", "submodule", "--quiet", "update", "--init");
    write(join(on.worktree, SUB), "inner/hook.sh", "inside\n");
    expect(git(on.worktree, "status", "--porcelain")).toBe("");
    expect((await on.unread()).paths).toEqual([`${SUB}/inner/`]);
  });

  it("is no file that stands as the remote's base branch holds it once a base that moved was merged after the review, and each such file of a base that exists here alone", async () => {
    for (const pushed of [true, false]) {
      const on = item();
      const remote = bareRemote(on.base, on.repo);
      for (const name of ["b.txt", "other.txt"]) write(on.repo, name, "another work item's\n");
      commitAll(on.repo, "feat: another work item");
      if (pushed) git(on.repo, "push", "--quiet", "origin", "main");
      git(on.worktree, "merge", "--quiet", "--no-edit", "main");
      expect((await on.unread()).paths).toEqual(pushed ? [] : ["b.txt", "other.txt"]);
      // What changed after the merge counts, also in a file of the base.
      write(on.worktree, "b.txt", "a session's\n");
      write(on.worktree, "a.txt", "a session's\n");
      expect((await on.unread()).paths).toEqual(pushed ? ["a.txt", "b.txt"] : ["a.txt", "b.txt", "other.txt"]);
      // The base moved again, and the branch does not hold that.
      write(on.repo, "later.txt", "later\n");
      commitAll(on.repo, "feat: later");
      if (pushed) git(on.repo, "push", "--quiet", "origin", "main");
      write(on.worktree, "later.txt", "later\n");
      git(on.worktree, "add", "later.txt");
      expect((await on.unread()).paths).toContain("later.txt");
      // And once more, by a commit the clone does not hold. It is fetched, and no ref is written, also where the person has a fetch bring every tag.
      git(on.repo, "config", "remote.origin.tagOpt", "--tags");
      if (pushed) git(remote, "update-ref", "refs/heads/main", git(remote, "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit-tree", "-p", "main", "-m", "elsewhere", "main^{tree}").trim());
      if (pushed) git(remote, "tag", "elsewhere", "main");
      const refs = git(on.repo, "for-each-ref");
      expect(await on.unread()).toMatchObject({ paths: pushed ? ["a.txt", "b.txt", "later.txt"] : ["a.txt", "b.txt", "later.txt", "other.txt"], baseUnread: "" });
      expect([git(on.repo, "for-each-ref"), existsSync(join(on.repo, ".git/worktrees/item/FETCH_HEAD"))]).toEqual([refs, false]);
    }
  });

  it("is a file a session changed though it wrote a ref of the clone by which git takes the file for the base's or for the one that was read", async () => {
    const on = item();
    bareRemote(on.base, on.repo);
    git(on.repo, "push", "--quiet", "origin", "main");
    const changed = ["b.txt", "local/added.sh"];
    for (const name of changed) write(on.worktree, name, "a session's\n");
    git(on.worktree, "add", "--force", "local/added.sh");
    const planted = commitAll(on.worktree, "feat: a session's");
    expect(await on.unread()).toMatchObject({ paths: changed, baseUnread: "" });
    git(on.worktree, "update-ref", "refs/remotes/origin/main", planted);
    expect((await on.unread()).paths).toEqual(changed);
    // A replacement has git take another commit for the one it names: the one the review read, the base's the branch holds, and a later one of the base, whose history then holds the session's commit.
    const held = head(on.repo);
    write(on.repo, "later.txt", "later\n");
    const later = commitAll(on.repo, "feat: later");
    git(on.repo, "push", "--quiet", "origin", "main");
    for (const [replaced, ...parent] of [[String(on.read)], [held], [later, "-p", planted]] as [string, ...string[]][]) {
      git(on.worktree, "replace", replaced, git(on.worktree, "commit-tree", ...parent, "-m", "planted", `${planted}^{tree}`).trim());
      expect(git(on.worktree, "show", `${replaced}:b.txt`)).toBe("a session's\n");
      expect((await on.unread()).paths).toEqual(changed);
      git(on.worktree, "replace", "-d", replaced);
    }
    // A change that no commit and no index holds stands on the disk alone.
    write(on.worktree, "a.txt", "on the disk\n");
    git(on.worktree, "replace", String(on.read), commitOnDisk(on.worktree));
    expect((await on.unread()).paths).toEqual(["a.txt", ...changed]);
  });

  it("is each file a merge of the base brought where the remote does not say what its base branch holds, with why, and the remote is asked only where a file differs", async () => {
    const on = item();
    git(on.repo, "remote", "add", "origin", join(on.base, "gone.git"));
    expect(await on.unread()).toMatchObject({ paths: [], baseUnread: "" });
    write(on.repo, "b.txt", "another work item's\n");
    commitAll(on.repo, "feat: another work item");
    git(on.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(on.worktree, "merge", "--quiet", "--no-edit", "main");
    const unread = await on.unread();
    expect(unread.paths).toEqual(["b.txt"]);
    expect(unread.baseUnread).toMatch(/^Owlery could not read the base branch `main` on `origin`, so a file that a merge of it brought counts here too: git ls-remote origin exited with code 128: .*\.$/u);
  });

  it("waits for a commit of the remote no longer than the limit, where the remote's git hangs", async () => {
    const on = repository();
    bareRemote(on.base, on.repo);
    const hangs = join(on.base, "upload-pack");
    // It ends by itself later than the limit, and a fetch that waited for it would fail by another sentence.
    standIn(hangs, 'for _ in $(seq 80); do [ -e "$0" ] && sleep 0.1; done; exit 1');
    git(on.repo, "config", "remote.origin.uploadpack", hangs);
    await expect(fetchCommit({ cwd: on.repo, env: ASKS.env, limitMs: 1000 }, "origin", "c".repeat(40))).rejects.toThrow("git fetch from origin did not end within 1 seconds and was stopped");
  });

  it("is what the daemon says of the files git ignores that changed while a stage ran, and of a stage it did not read", async () => {
    const on = item();
    const changed: IgnoredSaid = { folders: [{ folder: "local", counts: { new: 0, changed: 1, gone: 0 }, paths: [["local/mine.txt", "changed"]] }], unread: [], read: true };
    const missed: IgnoredSaid = { folders: [], unread: ["The build of phase 1"], read: false };
    for (const said of [changed, missed]) {
      const unread = await on.unread(said);
      expect([unread, allRead(unread)]).toEqual([{ paths: [], since: "the inspection", baseUnread: "", ignored: ignoredSays(said, on.worktree) }, false]);
      expect(unread.ignored).not.toBe("");
    }
  });

  it("is everything the branch changed where no review read it", async () => {
    const on = item({ reviewed: false });
    const all = { paths: ["a.txt"], since: null, baseUnread: "", ignored: "" };
    expect([await on.unread(), await on.unread(NOTHING, null)]).toEqual([all, all]);
    // The local base can be written by a session too, so the branch's start is the one the daemon stores.
    git(on.worktree, "update-ref", "refs/heads/main", "HEAD");
    expect(await on.unread()).toEqual(all);
  });

  it("is measured from the later of the newest round and the inspection, of those whose commit the branch still holds, whatever the verdict", async () => {
    const on = item();
    write(on.worktree, "b.txt", "a fix\n");
    const fixed = commitAll(on.worktree, "fix: what the round found");
    expect(await on.unread()).toMatchObject({ paths: ["b.txt"], since: "the inspection" });
    write(on.worktree, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), `${fixed} against main`));
    commitAll(on.worktree, "chore: record review round 2");
    expect(await on.unread()).toMatchObject({ paths: [], since: "review round 2" });
    // A record that names a commit the branch does not hold says nothing of it.
    write(on.worktree, `${DIRECTORY}/trail/rounds/round-3.md`, roundRecord(HEADING(3), `${"c".repeat(40)} against main`));
    commitAll(on.worktree, "chore: record review round 3");
    expect(await on.unread()).toMatchObject({ paths: [], since: "review round 2" });
    write(on.worktree, "b.txt", "another fix\n");
    commitAll(on.worktree, "fix: once more");
    commitVerdict(on.worktree, { workItem: NAME, verdict: "withheld reason: no case holds the fix" });
    expect(await on.unread()).toMatchObject({ paths: [], since: "the inspection" });
  });

  it("cannot be told where no review read the branch and no commit says where it started", async () => {
    const on = item({ reviewed: false });
    await expect(unreadWork({ worktree: on.worktree, directory: null, head: head(on.worktree), baseBranch: "main", baseCommit: null }, NOTHING, ASKS)).rejects.toThrow("no round and no inspection read the branch");
  });
});
