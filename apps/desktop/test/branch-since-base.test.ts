// layer: process
// What a work item's branch holds since its base
// (`src/daemon/branch-since-base.ts`): the count of new commits, the head,
// the commits and the changed files, the commit the changed files are read
// from, the base's commit with the counts ahead and behind, the count of the
// branch's own commits outside the records, and the read of a
// repository's branches in one git process. Each case runs git in
// a temporary repository or clone.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type BranchAsk, type BranchRead, type BaseStands, baseStands, branchChanges, branchCommits, branchHead, buildCommits, changesFrom, newCommits, readBranches } from "../src/daemon/branch-since-base";
import { branchedWorktree, commitFile, git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, clone, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Moves `ref` of the repository `n` commits on from `from`, each a commit of `from`'s files made with no checkout, and gives the last. */
function grown(repo: string, ref: string, n: number, from: string): string {
  let tip = from;
  for (let i = 0; i < n; i++) tip = git(repo, "commit-tree", `${tip}^{tree}`, "-p", tip, "-m", `${ref} ${String(i)}`).trim();
  git(repo, "update-ref", ref, tip);
  return tip;
}

/** How far a head is from the base a name gives (`baseStands`), or null where git gives no two counts. */
async function distanceFrom(repo: string, baseBranch: string, head: string): Promise<BaseStands["distance"]> {
  return (await baseStands(repo, baseBranch, head)).distance;
}

describe("newCommits", () => {
  /** Commits a new file in the folder, on whatever branch it has checked out. */
  function commit(folder: string, file: string): void {
    writeFileSync(join(folder, file), `${file}\n`);
    git(folder, "add", file);
    git(folder, "commit", "--quiet", "-m", `add ${file}`);
  }

  it("counts none on a branch just made, then each commit made in its worktree", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Counted", root });
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(0);
    commit(made.worktree, "one.txt");
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(1);
    commit(made.worktree, "two.txt");
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(2);
  });

  it("counts the work item's branch alone, not what the person's own checkout or another work item commits", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Mine", root });
    const other = await branchedWorktree({ folder: repo, title: "Other", root });
    commit(repo, "on-main.txt");
    commit(other.worktree, "on-other.txt");
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(0);
    expect(await newCommits(other.repo, other.branch, other.baseCommit)).toBe(1);
  });

  it("gives no count where git cannot give one: the branch is gone, or the repository is", async () => {
    const { repo, root, base } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Gone", root });
    expect(await newCommits(made.repo, "owlery/never-cut", made.baseCommit)).toBeNull();
    expect(await newCommits(join(base, "missing"), made.branch, made.baseCommit)).toBeNull();
  });
});

describe("what a branch holds since its base", () => {
  /** Commits whatever the folder holds, and gives the commit's short hash and its time. */
  function commitAll(folder: string, subject: string): { hash: string; at: number } {
    git(folder, "add", "--all");
    git(folder, "commit", "--quiet", "--allow-empty", "-m", subject);
    return { hash: git(folder, "rev-parse", "--short", "HEAD").trim(), at: Number(git(folder, "log", "-1", "--format=%ct").trim()) * 1000 };
  }

  async function cut(title: string) {
    const { repo, root, base } = repository();
    const made = await branchedWorktree({ folder: repo, title, root });
    return { ...made, base, head: async () => (await branchHead(made.repo, made.branch))! };
  }

  it("reads a branch's head, and none where the branch is gone", async () => {
    const made = await cut("Headed");
    expect(await branchHead(made.repo, made.branch)).toBe(made.baseCommit);
    writeFileSync(join(made.worktree, "one.txt"), "one\n");
    commitAll(made.worktree, "add one");
    expect(await branchHead(made.repo, made.branch)).toBe(git(made.worktree, "rev-parse", "HEAD").trim());
    expect(await branchHead(made.repo, "owlery/never-cut")).toBeNull();
    expect(await branchHead(join(made.base, "missing"), made.branch)).toBeNull();
  });

  it("lists no commit on a branch just made, then each commit newest first, with its short hash, its subject, its time and its lines", async () => {
    const made = await cut("Listed");
    expect(await branchCommits(made.repo, made.baseCommit, await made.head())).toEqual([]);
    writeFileSync(join(made.worktree, "one.txt"), "a\nb\nc\n");
    const one = commitAll(made.worktree, "add one");
    writeFileSync(join(made.worktree, "one.txt"), "a\nB\n");
    writeFileSync(join(made.worktree, "two.txt"), "two\n");
    // A subject that holds the character the daemon parts git's fields with.
    const two = commitAll(made.worktree, "change one\x1fand add two");
    // A moved file is one removed and one added, as the changed files count it.
    git(made.worktree, "mv", "one.txt", "moved.txt");
    const three = commitAll(made.worktree, "move one");
    expect(await branchCommits(made.repo, made.baseCommit, await made.head())).toEqual([
      { ...three, subject: "move one", added: 2, removed: 2 },
      { ...two, subject: "change one\x1fand add two", added: 2, removed: 2 },
      { ...one, subject: "add one", added: 3, removed: 0 },
    ]);
  });

  it("lists the 20 newest of a branch's commits, beside the count of all of them", async () => {
    const made = await cut("Long");
    for (let n = 1; n <= 25; n++) git(made.worktree, "commit", "--quiet", "--allow-empty", "-m", `commit ${n}`);
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(25);
    expect((await branchCommits(made.repo, made.baseCommit, await made.head()))?.map((each) => each.subject)).toEqual(Array.from({ length: 20 }, (_, i) => `commit ${25 - i}`));
  });

  it("gives a commit that changes no file no lines, and one whose files git counts no lines of, such as a binary file, no count", async () => {
    const made = await cut("Counted lines");
    const empty = commitAll(made.worktree, "nothing");
    writeFileSync(join(made.worktree, "owl.bin"), Buffer.from([0, 1, 2, 0, 255]));
    const binary = commitAll(made.worktree, "add a binary file");
    writeFileSync(join(made.worktree, "owl.bin"), Buffer.from([0, 9, 9, 0]));
    writeFileSync(join(made.worktree, "note.txt"), "one\ntwo\n");
    const mixed = commitAll(made.worktree, "change it, beside a note");
    expect(await branchCommits(made.repo, made.baseCommit, await made.head())).toEqual([
      { ...mixed, subject: "change it, beside a note", added: 2, removed: 0 },
      { ...binary, subject: "add a binary file", added: null, removed: null },
      { ...empty, subject: "nothing", added: 0, removed: 0 },
    ]);
  });

  it("lists the files a branch changed since its base, each with its lines, and counts a moved file as one removed and one added", async () => {
    const made = await cut("Changed");
    expect(await branchChanges(made.repo, made.baseCommit, await made.head())).toEqual({ files: 0, added: 0, removed: 0, list: [] });
    writeFileSync(join(made.worktree, "README.md"), "a repository\nof owls\n");
    mkdirSync(join(made.worktree, "src"));
    writeFileSync(join(made.worktree, "src", "새 파일 one.txt"), "하나\n둘\n");
    writeFileSync(join(made.worktree, "owl.bin"), Buffer.from([0, 1, 2, 0, 255]));
    commitAll(made.worktree, "first");
    // A second commit, so the changes are the branch's and not the last commit's.
    git(made.worktree, "mv", "README.md", "READ.md");
    commitAll(made.worktree, "second");
    expect(await branchChanges(made.repo, made.baseCommit, await made.head())).toEqual({
      files: 4,
      added: 4,
      removed: 1,
      list: [
        { path: "READ.md", added: 2, removed: 0 },
        { path: "README.md", added: 0, removed: 1 },
        { path: "owl.bin", added: null, removed: null },
        { path: "src/새 파일 one.txt", added: 2, removed: 0 },
      ],
    });
  });

  it("reads a branch's changes from the commit its head last shares with its base branch, so a merge of the base brings none of the base's own files, and from the base commit where no base branch is recorded, its name is no ref's or the two share no commit (#62, scenario 3)", async () => {
    const made = await cut("Shared");
    writeFileSync(join(made.worktree, "own.txt"), "own\n");
    commitAll(made.worktree, "add own");
    writeFileSync(join(made.repo, "base.txt"), "the base's own\n");
    commitAll(made.repo, "the base moves on");
    git(made.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const head = await made.head();
    const shared = git(made.repo, "rev-parse", "main").trim();
    expect(await changesFrom(made.repo, made.baseCommit, "main", head)).toBe(shared);
    expect((await branchChanges(made.repo, shared, head))?.list.map(({ path }) => path)).toEqual(["own.txt"]);
    // Read from the base commit, the base's own file stands among the branch's.
    expect((await branchChanges(made.repo, made.baseCommit, head))?.list.map(({ path }) => path)).toEqual(["base.txt", "own.txt"]);
    expect(await changesFrom(made.repo, made.baseCommit, null, head)).toBe(made.baseCommit);
    expect(await changesFrom(made.repo, made.baseCommit, "gone/away", head)).toBe(made.baseCommit);
    // A base branch that shares no commit with the head: a history of its own.
    git(made.repo, "checkout", "--quiet", "--orphan", "alone");
    commitAll(made.repo, "a history of its own");
    expect(await changesFrom(made.repo, made.baseCommit, "alone", head)).toBe(made.baseCommit);
  });

  it("gives a merge commit the lines it brought onto the branch, which are its difference from its first parent", async () => {
    const made = await cut("Merged into");
    writeFileSync(join(made.worktree, "own.txt"), "own\n");
    const own = commitAll(made.worktree, "add own");
    writeFileSync(join(made.repo, "README.md"), "a repository\nof owls\nand more\n");
    const onMain = commitAll(made.repo, "say more");
    git(made.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const merge = { hash: git(made.worktree, "rev-parse", "--short", "HEAD").trim(), at: Number(git(made.worktree, "log", "-1", "--format=%ct").trim()) * 1000 };
    const commits = (await branchCommits(made.repo, made.baseCommit, await made.head()))!;
    expect(commits[0]).toEqual({ ...merge, subject: "merge main", added: 2, removed: 0 });
    // The base's own commit and the branch's stand under it, in whichever order their times give.
    expect(commits.slice(1)).toEqual(expect.arrayContaining([{ ...onMain, subject: "say more", added: 2, removed: 0 }, { ...own, subject: "add own", added: 1, removed: 0 }]));
    expect(commits).toHaveLength(3);
  });

  it("reads the commits and the changes of a branch whose list of files is longer than a megabyte of git's output", async () => {
    const made = await cut("Wide");
    // Three names of 250 letters: 1500 files under them are more than a megabyte of paths, twice over in a diff's two columns of counts.
    const deep = join("a".repeat(250), "b".repeat(250), "c".repeat(250));
    mkdirSync(join(made.worktree, deep), { recursive: true });
    for (let n = 0; n < 1500; n++) writeFileSync(join(made.worktree, deep, `file-${n}.txt`), "one\n");
    const wide = commitAll(made.worktree, "add many files");
    const head = await made.head();
    expect(await branchCommits(made.repo, made.baseCommit, head)).toEqual([{ ...wide, subject: "add many files", added: 1500, removed: 0 }]);
    const changes = (await branchChanges(made.repo, made.baseCommit, head))!;
    expect({ files: changes.files, added: changes.added, removed: changes.removed, listed: changes.list.length }).toEqual({ files: 1500, added: 1500, removed: 0, listed: 50 });
  });

  it("counts how many commits a head holds that its base branch does not, and how many the base holds that the head does not: a merge of the base counts as the head's own, and the base's commits it took count no longer behind", async () => {
    const made = await cut("Ahead");
    const distance = async () => await distanceFrom(made.repo, "main", await made.head());
    expect(await distance()).toEqual({ ahead: 0, behind: 0 });
    writeFileSync(join(made.worktree, "own.txt"), "own\n");
    commitAll(made.worktree, "add own");
    expect(await distance()).toEqual({ ahead: 1, behind: 0 });
    writeFileSync(join(made.repo, "README.md"), "a repository\nof owls\n");
    commitAll(made.repo, "say more");
    commitAll(made.repo, "and more");
    expect(await distance()).toEqual({ ahead: 1, behind: 2 });
    git(made.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    // Four commits since the cut, two of them the base's own.
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(4);
    expect(await distance()).toEqual({ ahead: 2, behind: 0 });
    // The base takes the branch, and the branch is ahead by none and behind by none.
    git(made.repo, "merge", "--quiet", "--ff-only", made.branch);
    expect(await distance()).toEqual({ ahead: 0, behind: 0 });
    expect(await newCommits(made.repo, made.branch, made.baseCommit)).toBe(4);
  });

  it("counts against a remote's branch as the clone holds it, so a fetch moves both counts, gives none once a fetch pruned the branch, and reads a base's name as the local branch where one bears it", async () => {
    const { repo, origin, root } = clone();
    const made = await branchedWorktree({ folder: repo, title: "Ahead of the remote", root });
    expect(made.baseBranch).toBe("origin/main");
    commitFile(made.worktree, "own.txt");
    const head = (await branchHead(made.repo, made.branch))!;
    expect(await distanceFrom(repo, "origin/main", head)).toEqual({ ahead: 1, behind: 0 });
    // The remote's main takes the commit, and the count moves only once the clone fetches.
    git(origin, "pull", "--quiet", "--ff-only", repo, made.branch);
    expect(await distanceFrom(repo, "origin/main", head)).toEqual({ ahead: 1, behind: 0 });
    git(repo, "fetch", "--quiet", "origin");
    expect(await distanceFrom(repo, "origin/main", head)).toEqual({ ahead: 0, behind: 0 });
    // The remote's main gains a commit the branch does not hold, and the branch is behind it only once the clone fetches.
    commitFile(origin, "theirs.txt");
    expect(await distanceFrom(repo, "origin/main", head)).toEqual({ ahead: 0, behind: 0 });
    git(repo, "fetch", "--quiet", "origin");
    expect(await distanceFrom(repo, "origin/main", head)).toEqual({ ahead: 0, behind: 1 });
    // The local main never moved, and a base named `main` is still read as it.
    expect(await distanceFrom(repo, "main", head)).toEqual({ ahead: 1, behind: 0 });
    git(origin, "checkout", "--quiet", "-b", "renamed");
    git(origin, "branch", "--quiet", "-D", "main");
    git(repo, "fetch", "--quiet", "--prune", "origin");
    expect(await distanceFrom(repo, "origin/main", head)).toBeNull();
    // A remote's HEAD entry is no base.
    git(repo, "remote", "set-head", "origin", "renamed");
    expect(commitOf(repo, "refs/remotes/origin/HEAD")).toBe(commitOf(repo, "refs/remotes/origin/renamed"));
    expect(await distanceFrom(repo, "origin/HEAD", `${head}~1`)).toBeNull();
    // A local branch of a remote's branch's name is the one a base's name reads.
    git(repo, "branch", "--quiet", "origin/renamed", made.baseCommit);
    expect(await distanceFrom(repo, "origin/renamed", head)).toEqual({ ahead: 1, behind: 0 });
  });

  it("gives no count of commits ahead or behind where the base branch is gone, the head is no commit, or the repository is gone", async () => {
    const made = await cut("Ahead of none");
    const head = await made.head();
    expect(await distanceFrom(made.repo, "never-cut", head)).toBeNull();
    expect(await distanceFrom(made.repo, "main", "0".repeat(40))).toBeNull();
    expect(await distanceFrom(join(made.base, "missing"), "main", head)).toBeNull();
  });

  /** What `branchHead`, `newCommits` and `baseStands` give of each ask now, which `readBranches` gives in one read. */
  async function oneByOne(repo: string, asks: readonly BranchAsk[]): Promise<BranchRead[]> {
    return Promise.all(
      asks.map(async ({ branch, baseCommit, baseBranch }) => {
        const head = await branchHead(repo, branch);
        return { head, count: await newCommits(repo, branch, baseCommit), ...(baseBranch === null || head === null ? { base: null, distance: null } : await baseStands(repo, baseBranch, head)) };
      }),
    );
  }

  /** A repository whose `main` stands at `start`, with the branch `owlery/one` two commits on from it and `owlery/two` one commit on, made with no checkout. */
  function twoBranches() {
    const made = repository();
    const start = commitOf(made.repo, "HEAD");
    return { ...made, start, one: grown(made.repo, "refs/heads/owlery/one", 2, start), two: grown(made.repo, "refs/heads/owlery/two", 1, start) };
  }

  it("reads each work item's head, count, base and distance as branchHead, newCommits and baseStands give them, for a local base, a remote's base beside a local branch under its name, a base that is a remote's HEAD, is gone or only names refs under it, no base, two base commits and a branch that names another", async () => {
    const { repo, origin } = clone();
    const start = commitOf(repo, "HEAD");
    // Each base stands one commit further from `start` than the branch read against it, so no distance has ahead and behind equal, and a swap of the two is seen.
    commitFile(origin, "theirs.txt");
    commitFile(origin, "theirs-2.txt");
    git(repo, "fetch", "--quiet", "origin");
    const trunk = grown(repo, "refs/heads/trunk", 3, start);
    const one = grown(repo, "refs/heads/owlery/one", 2, start);
    const two = grown(repo, "refs/heads/owlery/two", 1, start);
    git(repo, "symbolic-ref", "refs/heads/alias", "refs/heads/owlery/one");
    // A local branch under a remote's base's name, which the base's local pattern lists, though no local branch bears the name.
    grown(repo, "refs/heads/origin/main/x", 1, start);
    const asks: BranchAsk[] = [
      { branch: "owlery/one", baseCommit: start, baseBranch: "trunk" },
      { branch: "owlery/two", baseCommit: start, baseBranch: "origin/main" },
      { branch: "owlery/two", baseCommit: start, baseBranch: "origin/HEAD" },
      { branch: "owlery/one", baseCommit: start, baseBranch: "gone" },
      // A base's name whose patterns list only the remote's branches under it.
      { branch: "owlery/one", baseCommit: start, baseBranch: "origin" },
      { branch: "owlery/two", baseCommit: start, baseBranch: null },
      { branch: "alias", baseCommit: trunk, baseBranch: "trunk" },
    ];
    const read = await readBranches(repo, asks);
    expect(read).toEqual([
      { head: one, count: 2, base: trunk, distance: { ahead: 2, behind: 3 } },
      { head: two, count: 1, base: commitOf(origin, "HEAD"), distance: { ahead: 1, behind: 2 } },
      { head: two, count: 1, base: null, distance: null },
      { head: one, count: 2, base: null, distance: null },
      { head: one, count: 2, base: null, distance: null },
      { head: two, count: 1, base: null, distance: null },
      { head: one, count: 2, base: trunk, distance: { ahead: 2, behind: 3 } },
    ]);
    expect(read).toEqual(await oneByOne(repo, asks));
  });

  it("reads a branch that is gone, beside one whose name it opens, and a repository that is gone as branchHead, newCommits and baseStands give them", async () => {
    const { repo, base, start, one } = twoBranches();
    grown(repo, "refs/heads/feat/x", 1, start);
    const asks: BranchAsk[] = [
      { branch: "owlery/one", baseCommit: start, baseBranch: "main" },
      { branch: "feat", baseCommit: start, baseBranch: "main" },
    ];
    const read = await readBranches(repo, asks);
    expect(read).toEqual([
      { head: one, count: 2, base: start, distance: { ahead: 2, behind: 0 } },
      { head: null, count: null, base: null, distance: null },
    ]);
    expect(read).toEqual(await oneByOne(repo, asks));
    expect(await readBranches(join(base, "missing"), asks)).toEqual(await oneByOne(join(base, "missing"), asks));
    expect(await readBranches(join(base, "missing"), asks)).toEqual([{ head: null, count: null, base: null, distance: null }, { head: null, count: null, base: null, distance: null }]);
  });

  it("reads the branches of a repository's work items with one git process", async () => {
    const { repo, start, one, two } = twoBranches();
    const asks: BranchAsk[] = [
      { branch: "owlery/one", baseCommit: start, baseBranch: "main" },
      { branch: "owlery/two", baseCommit: one, baseBranch: "owlery/one" },
    ];
    let read: BranchRead[] = [];
    const started = await traced(async () => {
      read = await readBranches(repo, asks);
    });
    expect(read).toEqual([
      { head: one, count: 2, base: start, distance: { ahead: 2, behind: 0 } },
      { head: two, count: 1, base: one, distance: { ahead: 1, behind: 2 } },
    ]);
    expect(started.map((args) => args[0])).toEqual(["for-each-ref"]);
  });

  it("reads a count from the commands of today where the base commit was pruned, which git cannot count from", async () => {
    const { repo, start, one } = twoBranches();
    const pruned = git(repo, "commit-tree", `${start}^{tree}`, "-m", "never held").trim();
    git(repo, "prune", "--expire=now");
    const asks: BranchAsk[] = [{ branch: "owlery/one", baseCommit: pruned, baseBranch: "main" }];
    const read = await readBranches(repo, asks);
    expect(read).toEqual([{ head: one, count: null, base: start, distance: { ahead: 2, behind: 0 } }]);
    expect(read).toEqual(await oneByOne(repo, asks));
  });

  it("reads a branch whose name holds `)`, beside the branch its name opens with, from the commands of today, and starts no process that names it in an atom", async () => {
    const { repo, start } = twoBranches();
    grown(repo, "refs/heads/fix", 1, start);
    const odd = grown(repo, "refs/heads/fix)b", 2, start);
    const asks: BranchAsk[] = [{ branch: "fix)b", baseCommit: start, baseBranch: "main" }];
    let read: BranchRead[] = [];
    const started = await traced(async () => {
      read = await readBranches(repo, asks);
    });
    expect(read).toEqual([{ head: odd, count: 2, base: start, distance: { ahead: 2, behind: 0 } }]);
    expect(read).toEqual(await oneByOne(repo, asks));
    expect(started.filter((args) => args.some((arg) => arg.includes("ahead-behind")))).toEqual([]);
  });

  it("reads the same counts on a git that knows no `ahead-behind`, as git 2.40 does not", async () => {
    const { repo, base, start, one, two } = twoBranches();
    const asks: BranchAsk[] = [
      { branch: "owlery/one", baseCommit: start, baseBranch: "main" },
      { branch: "owlery/two", baseCommit: start, baseBranch: "owlery/one" },
    ];
    const today = await oneByOne(repo, asks);
    const bin = join(base, "old-git");
    mkdirSync(bin);
    const path = process.env.PATH ?? "";
    // What git 2.40 says of an atom it does not know, and its exit.
    standIn(join(bin, "git"), `case "$*" in *ahead-behind*) echo "fatal: unknown field name: ahead-behind" >&2; exit 128 ;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    const read = await readBranches(repo, asks);
    expect(read).toEqual([
      { head: one, count: 2, base: start, distance: { ahead: 2, behind: 0 } },
      { head: two, count: 1, base: one, distance: { ahead: 1, behind: 2 } },
    ]);
    expect(read).toEqual(today);
  });

  it("lists 50 files of a branch that changed more, beside the count and the lines of all of them", async () => {
    const made = await cut("Many files");
    for (let n = 10; n < 65; n++) writeFileSync(join(made.worktree, `file-${n}.txt`), "one\ntwo\n");
    commitAll(made.worktree, "many");
    const changes = (await branchChanges(made.repo, made.baseCommit, await made.head()))!;
    expect({ ...changes, list: changes.list.map((file) => file.path) }).toEqual({ files: 55, added: 110, removed: 0, list: Array.from({ length: 50 }, (_, i) => `file-${i + 10}.txt`) });
  });

  it("gives neither commits nor changes where git cannot: the repository is gone, or the base commit is not one", async () => {
    const made = await cut("Gone");
    const head = await made.head();
    expect(await branchCommits(join(made.base, "missing"), made.baseCommit, head)).toBeNull();
    expect(await branchChanges(join(made.base, "missing"), made.baseCommit, head)).toBeNull();
    expect(await branchCommits(made.repo, "0".repeat(40), head)).toBeNull();
    expect(await branchChanges(made.repo, "0".repeat(40), head)).toBeNull();
  });
});

describe("buildCommits", () => {
  const DIRECTORY = "agentory/threads/1-item";

  /** Writes each file into the folder, commits whatever the folder holds, and gives the commit. */
  function committed(folder: string, subject: string, files: Record<string, string> = {}): string {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(folder, path, ".."), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
    git(folder, "add", "--all");
    git(folder, "commit", "--quiet", "--allow-empty", "-m", subject);
    return git(folder, "rev-parse", "HEAD").trim();
  }

  /** How many commits `head` holds after `baseCommit`, and where it stands from the base `base`, or from none. */
  async function readOf(repo: string, baseCommit: string, head: string, base: string | null = "main"): Promise<BaseStands & { count: number }> {
    return { count: Number(git(repo, "rev-list", "--count", `${baseCommit}..${head}`)), ...(base === null ? { base: null, distance: null } : await baseStands(repo, base, head)) };
  }

  /** The count at a branch's head, or at `head`, and whether the base took one of its commits, against where the base `main` stands now, or against none. */
  async function buildOf(repo: string, made: { baseCommit: string; worktree: string }, { head = commitOf(made.worktree, "HEAD"), base = "main" as string | null, directory = DIRECTORY as string | null } = {}): Promise<{ count: number; taken: boolean }> {
    return buildCommits(repo, made.baseCommit, head, await readOf(repo, made.baseCommit, head, base), directory);
  }

  /** The count alone. */
  const countOf = async (...asked: Parameters<typeof buildOf>): Promise<number> => (await buildOf(...asked)).count;

  it("counts the branch's commits after the base commit that change a path outside the records, at the head it is given: a moved file as the path it left and the one it took, a sibling folder's path as outside, a path with a line break or a quote as it is, and no merge and no commit that changes no path; and any path where there is no directory (H1 of #590)", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Built", root });
    expect(await countOf(repo, made)).toBe(0);
    const recordsOnly = committed(made.worktree, "records", { [`${DIRECTORY}/routing.md`]: "routing\n", [`${DIRECTORY}/a\nb.md`]: "odd\n", [`${DIRECTORY}/"quoted".md`]: "odd\n" });
    expect(await countOf(repo, made)).toBe(0);
    committed(made.worktree, "code beside a record", { "src/one.ts": "one\n", [`${DIRECTORY}/plan.md`]: "plan\n" });
    committed(made.worktree, "empty");
    committed(made.worktree, "a sibling's", { [`${DIRECTORY}-2/routing.md`]: "other\n" });
    git(made.worktree, "mv", `${DIRECTORY}/routing.md`, "routing.md");
    committed(made.worktree, "moved out");
    git(made.worktree, "mv", "src/one.ts", `${DIRECTORY}/one.ts`);
    committed(made.worktree, "moved in");
    // A side branch of records alone, merged with a merge commit.
    git(made.worktree, "switch", "--quiet", "-c", "side");
    committed(made.worktree, "records on the side", { [`${DIRECTORY}/frame/design.md`]: "design\n" });
    git(made.worktree, "switch", "--quiet", made.branch);
    git(made.worktree, "merge", "--quiet", "--no-ff", "-m", "merge the side", "side");
    committed(made.worktree, "records after the build", { [`${DIRECTORY}/trail/phases/phase-1.md`]: "phase\n" });
    expect(await newCommits(repo, made.branch, made.baseCommit)).toBe(9);
    // The code beside a record, the sibling's, moved out and moved in.
    expect(await countOf(repo, made)).toBe(4);
    // With no directory the three commits of the records count too, and the empty one and the merge do not.
    expect(await countOf(repo, made, { directory: null })).toBe(7);
    // The head it is given, and not the branch's: an earlier commit counts what that commit holds.
    expect(await countOf(repo, made, { head: recordsOnly })).toBe(0);
  });

  it("leaves out the base's own commits and each merge that brought them, whatever the merge brought, while the base stands, and counts every commit after the base commit that is no merge where there is no base (S1, S2, S8 of #590)", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Beside", root });
    committed(made.worktree, "records", { [`${DIRECTORY}/routing.md`]: "routing\n" });
    committed(repo, "on main", { "main.txt": "main\n" });
    git(made.worktree, "merge", "--quiet", "--no-edit", "main");
    // The base's own commit changed a path outside the records, and so did the merge that brought it.
    expect(await countOf(repo, made)).toBe(0);
    committed(made.worktree, "code", { "src/one.ts": "one\n" });
    committed(repo, "on main again", { "main.txt": "main, again\n" });
    git(made.worktree, "merge", "--quiet", "--no-commit", "--no-ff", "main");
    // A file of the merge's own: a build that stands in the merge alone is no commit to count.
    committed(made.worktree, "merge main, with a file", { "src/of-the-merge.ts": "merge\n" });
    expect(await countOf(repo, made)).toBe(1);
    committed(made.worktree, "more code", { "src/two.ts": "two\n" });
    expect(await countOf(repo, made)).toBe(2);
    expect(await countOf(repo, made, { base: null })).toBe(4);
    // A name no ref bears any more is no base.
    expect(await countOf(repo, made, { base: "gone" })).toBe(4);
  });

  it("keeps the count of a branch its base took by a merge commit, straight or through another branch, and as the base moves on, and counts after a squash too, once the branch merged it back; and reads a branch rebased on its base by its own commits (S4, S5, S9 of #590)", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Taken", root });
    const other = await branchedWorktree({ folder: repo, title: "Squashed", root });
    const nested = await branchedWorktree({ folder: repo, title: "Nested", root });
    for (const { worktree } of [made, other, nested]) {
      const own = worktree.split("/").at(-1)!;
      committed(worktree, "records", { [`${DIRECTORY}/routing.md`]: "routing\n" });
      committed(worktree, "code", { [`src/${own}-one.ts`]: "one\n" });
      committed(worktree, "more code", { [`src/${own}-two.ts`]: "two\n" });
    }
    committed(repo, "on main", { "main.txt": "main\n" });
    git(made.worktree, "merge", "--quiet", "--no-edit", "main");
    expect(await countOf(repo, made)).toBe(2);
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", made.branch);
    expect(await countOf(repo, made)).toBe(2);
    committed(repo, "main after the merge", { "main.txt": "main, after\n" });
    expect(await countOf(repo, made)).toBe(2);
    // The base takes a branch that took this one, so no merge on the base's line names this branch's head.
    git(repo, "switch", "--quiet", "-c", "carrier");
    git(repo, "merge", "--quiet", "--no-ff", "-X", "ours", "--no-edit", nested.branch);
    git(repo, "switch", "--quiet", "main");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "carrier");
    expect(await countOf(repo, nested)).toBe(2);
    // A squash is a commit of the base's own, and holds none of the branch's.
    git(repo, "merge", "--quiet", "--squash", "-X", "ours", other.branch);
    git(repo, "commit", "--quiet", "-m", "squashed");
    expect(await countOf(repo, other)).toBe(2);
    git(other.worktree, "merge", "--quiet", "-X", "ours", "--no-edit", "main");
    expect(await countOf(repo, other)).toBe(2);
    // Rebased on the base, the branch still starts from the base commit it was cut at.
    const rebased = await branchedWorktree({ folder: repo, title: "Rebased", root });
    committed(rebased.worktree, "code", { "src/rebased.ts": "one\n" });
    committed(repo, "main under the rebase", { "main.txt": "main, last\n" });
    git(rebased.worktree, "rebase", "--quiet", "main");
    expect(await newCommits(repo, rebased.branch, rebased.baseCommit)).toBe(2);
    expect(await countOf(repo, rebased)).toBe(1);
  });

  it("counts none where the head stands on the base's own first-parent line and no trailer names the work item: a base fast-forwarded to the branch, a branch with no commit of its own brought up to a base that moved, and a merged branch brought up to it (S6, S7 of #590)", async () => {
    const { repo, root } = repository();
    const taken = await branchedWorktree({ folder: repo, title: "Forwarded", root });
    const merged = await branchedWorktree({ folder: repo, title: "Merged", root });
    const idle = await branchedWorktree({ folder: repo, title: "Idle", root });
    committed(taken.worktree, "code", { "src/one.ts": "one\n" });
    git(repo, "merge", "--quiet", "--ff-only", taken.branch);
    expect(await countOf(repo, taken)).toBe(0);
    committed(merged.worktree, "code", { "src/two.ts": "two\n" });
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", merged.branch);
    expect(await countOf(repo, merged)).toBe(1);
    for (const { worktree } of [merged, idle]) git(worktree, "merge", "--quiet", "--ff-only", "main");
    // The base moves on from where the two stand.
    committed(repo, "on main", { "main.txt": "main\n" });
    for (const each of [taken, merged, idle]) expect(await countOf(repo, each)).toBe(0);
  });

  it("goes on counting the commits the base took by a merge commit once a commit of records, more code or a merge of the base follows on the branch, and once the base took it again, and says from the first of them on that the base took one; and none with no trailer of those a base took by a fast-forward (S4, S9 of #590)", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Went on", root });
    committed(repo, "on main", { "main.txt": "main\n" });
    git(made.worktree, "merge", "--quiet", "--no-edit", "main");
    committed(made.worktree, "code", { "src/one.ts": "one\n" });
    committed(made.worktree, "more code", { "src/two.ts": "two\n" });
    expect(await buildOf(repo, made)).toEqual({ count: 2, taken: false });
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", made.branch);
    const counted = [await buildOf(repo, made)];
    committed(made.worktree, "a step taken", { [`${DIRECTORY}/decisions.md`]: "taken\n" });
    counted.push(await buildOf(repo, made));
    committed(repo, "on main again", { "main.txt": "main, again\n" });
    git(made.worktree, "merge", "--quiet", "--no-edit", "main");
    counted.push(await buildOf(repo, made));
    committed(made.worktree, "code after the merge", { "src/three.ts": "three\n" });
    counted.push(await buildOf(repo, made));
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", made.branch);
    counted.push(await buildOf(repo, made));
    committed(made.worktree, "another step taken", { [`${DIRECTORY}/decisions.md`]: "taken twice\n" });
    counted.push(await buildOf(repo, made));
    expect(counted).toEqual([2, 2, 2, 3, 3, 3].map((count) => ({ count, taken: true })));
    const forwarded = await branchedWorktree({ folder: repo, title: "Forwarded", root });
    committed(forwarded.worktree, "code", { "src/four.ts": "four\n" });
    git(repo, "merge", "--quiet", "--ff-only", forwarded.branch);
    committed(forwarded.worktree, "a step taken", { [`${DIRECTORY}/decisions.md`]: "taken again\n" });
    expect(await buildOf(repo, forwarded)).toEqual({ count: 0, taken: false });
  });

  it("says that the base took none of code that was taken back, of a branch it squashed and that merged the squash back, and of a branch whose records alone it took (S3, S5, S7 of #590)", async () => {
    const { repo, root } = repository();
    const back = await branchedWorktree({ folder: repo, title: "Taken back", root });
    const squashed = await branchedWorktree({ folder: repo, title: "Squashed", root });
    const recorded = await branchedWorktree({ folder: repo, title: "Recorded", root });
    committed(back.worktree, "code", { "src/one.ts": "one\n" });
    git(back.worktree, "revert", "--no-edit", "HEAD");
    committed(repo, "on main", { "main.txt": "main\n" });
    git(back.worktree, "merge", "--quiet", "--no-edit", "main");
    expect(await buildOf(repo, back)).toEqual({ count: 2, taken: false });
    committed(squashed.worktree, `code\n\nAICD-Routing: 1-item`, { "src/two.ts": "two\n" });
    git(repo, "merge", "--quiet", "--squash", squashed.branch);
    // The message git gives a squash: it quotes the commits' own, indented, so none of its lines is a trailer.
    git(repo, "commit", "--quiet", "--no-edit");
    git(squashed.worktree, "merge", "--quiet", "--no-edit", "main");
    committed(squashed.worktree, "a step taken", { [`${DIRECTORY}/decisions.md`]: "taken\n" });
    expect(await buildOf(repo, squashed)).toEqual({ count: 1, taken: false });
    committed(recorded.worktree, "records", { [`${DIRECTORY}/routing.md`]: "routing\n" });
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", recorded.branch);
    committed(recorded.worktree, "a step taken", { [`${DIRECTORY}/decisions.md`]: "taken\n" });
    expect(await buildOf(repo, recorded)).toEqual({ count: 0, taken: false });
  });

  it("counts, where the branch's line stands on the base's own, the commits that name the work item in a routing trailer and change more than its records, and says that the base took them: after a fast-forward either way and once the branch went on; and no commit with no trailer, with another work item's or with the name in a sentence, nor any where there is no directory", async () => {
    const { repo, root } = repository();
    const taken = await branchedWorktree({ folder: repo, title: "Forwarded", root });
    const idle = await branchedWorktree({ folder: repo, title: "Idle", root });
    committed(taken.worktree, "records\n\nAICD-Routing: 1-item", { [`${DIRECTORY}/routing.md`]: "routing\n" });
    committed(taken.worktree, "code\n\nAICD-Routing: 1-item\nCo-Authored-By: Someone <someone@owlery.invalid>", { "src/one.ts": "one\n" });
    committed(taken.worktree, "code under the earlier key, on a folded line\n\nIADD-Routing:\n 1-item", { "src/two.ts": "two\n" });
    committed(taken.worktree, "code with no trailer", { "src/three.ts": "three\n" });
    committed(taken.worktree, "a sentence\n\nAICD-Routing: 1-item\n\nis what the trailer of this work says.", { "src/four.ts": "four\n" });
    committed(taken.worktree, "another work item's\n\nAICD-Routing: 1-item-2", { "src/five.ts": "five\n" });
    expect(await buildOf(repo, taken)).toEqual({ count: 5, taken: false });
    git(repo, "merge", "--quiet", "--ff-only", taken.branch);
    expect(await buildOf(repo, taken)).toEqual({ count: 2, taken: true });
    committed(taken.worktree, "a step taken\n\nAICD-Routing: 1-item", { [`${DIRECTORY}/decisions.md`]: "taken\n" });
    expect(await buildOf(repo, taken)).toEqual({ count: 2, taken: true });
    expect(await buildOf(repo, taken, { directory: null })).toEqual({ count: 1, taken: false });
    // Another work item's branch, brought up to a base that holds all of these before any code of its own.
    git(idle.worktree, "merge", "--quiet", "--ff-only", "main");
    expect(await buildOf(repo, idle, { directory: "agentory/threads/2-item" })).toEqual({ count: 0, taken: false });
    committed(idle.worktree, "records", { "agentory/threads/2-item/routing.md": "routing\n" });
    expect(await buildOf(repo, idle, { directory: "agentory/threads/2-item" })).toEqual({ count: 0, taken: false });
    // A branch its base took by a merge commit, then brought up to it, keeps what its trailers name.
    const merged = await branchedWorktree({ folder: repo, title: "Merged", root });
    committed(merged.worktree, "code\n\nAICD-Routing: 3-item", { "src/six.ts": "six\n" });
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", merged.branch);
    git(merged.worktree, "merge", "--quiet", "--ff-only", "main");
    committed(merged.worktree, "more code", { "src/seven.ts": "seven\n" });
    expect(await buildOf(repo, merged, { directory: "agentory/threads/3-item" })).toEqual({ count: 2, taken: true });
    // Taken again by a merge commit, a commit that no trailer names is still told, beside those of the base's line that none names.
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", merged.branch);
    committed(merged.worktree, "records", { "agentory/threads/4-item/decisions.md": "taken\n" });
    expect(await buildOf(repo, merged, { directory: "agentory/threads/4-item" })).toEqual({ count: 1, taken: true });
  });

  it("starts one git process for a count where the base holds no commit after the base commit, one more where the branch merged its base, three once the base took the branch, five where it then went on, one more where the walk ends on the base's own line, and none where the branch holds no commit", async () => {
    const { repo, root } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Traced", root });
    const started = async (): Promise<string[]> => {
      const head = commitOf(made.worktree, "HEAD");
      const stands = await readOf(repo, made.baseCommit, head);
      return (await traced(async () => void (await buildCommits(repo, made.baseCommit, head, stands, DIRECTORY)))).map((args) => args[0]!);
    };
    expect(await started()).toEqual([]);
    committed(made.worktree, "code", { "src/one.ts": "one\n" });
    expect(await started()).toEqual(["log"]);
    committed(repo, "on main", { "main.txt": "main\n" });
    expect(await started()).toEqual(["log"]);
    git(made.worktree, "merge", "--quiet", "--no-edit", "main");
    expect(await started()).toEqual(["log", "rev-list"]);
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", made.branch);
    expect(await started()).toEqual(["rev-list", "log", "rev-list"]);
    committed(made.worktree, "records", { [`${DIRECTORY}/decisions.md`]: "taken\n" });
    expect(await started()).toEqual(["log", "rev-list", "rev-list", "log", "rev-list"]);
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", made.branch);
    git(made.worktree, "merge", "--quiet", "--ff-only", "main");
    expect(await started()).toEqual(["rev-list", "log"]);
  });

  it("throws where git cannot give the commits: the base commit is not one, the repository is gone, or git did not count how far the base is", async () => {
    const { repo, root, base } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Unread", root });
    const head = committed(made.worktree, "code", { "src/one.ts": "one\n" });
    const stands = await readOf(repo, made.baseCommit, head);
    await expect(buildCommits(repo, "0".repeat(40), head, stands, DIRECTORY)).rejects.toThrow(/0{40}/u);
    await expect(buildCommits(join(base, "missing"), made.baseCommit, head, stands, DIRECTORY)).rejects.toThrow();
    // A base whose distance git did not count may hold the head, so no count is told.
    await expect(buildCommits(repo, made.baseCommit, head, { ...stands, distance: null }, DIRECTORY)).rejects.toThrow("git did not say whether");
  });

  it("counts signed commits as it counts others where the repository's git sets `log.showSignature`, whose check of each signature would be read as commits", async () => {
    const { repo, root, base } = repository();
    const made = await branchedWorktree({ folder: repo, title: "Signed", root });
    // An ssh key of the case's own, which signs each commit and which the repository's git checks each signature against.
    const key = join(base, "signing-key");
    execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", key]);
    writeFileSync(join(base, "allowed-signers"), `test@owlery.invalid ${readFileSync(`${key}.pub`, "utf8")}`);
    git(repo, "config", "gpg.format", "ssh");
    git(repo, "config", "user.signingkey", key);
    git(repo, "config", "gpg.ssh.allowedSignersFile", join(base, "allowed-signers"));
    git(repo, "config", "log.showSignature", "true");
    for (const [subject, path] of [["records", `${DIRECTORY}/routing.md`], ["code", "src/one.ts"]] as const) {
      mkdirSync(join(made.worktree, path, ".."), { recursive: true });
      writeFileSync(join(made.worktree, path), `${subject}\n`);
      git(made.worktree, "add", "--all");
      git(made.worktree, "commit", "--quiet", "-S", "-m", subject);
    }
    const head = git(made.worktree, "rev-parse", "HEAD").trim();
    // The setting is on: git's own log prints each signature's check.
    expect(git(made.worktree, "log", "-1", "--format=%H", head)).toContain("Good \"git\" signature");
    expect(await countOf(repo, made)).toBe(1);
  });
});
