// layer: process
// The reads of commits a chain makes (`src/daemon/commit-reads.ts`): the
// values of a trailer, the work a branch took from another work item's
// branch, the commits, the paths and the files a chain reads of a
// worktree. The paths a push sends, and which of them Owlery refuses, are
// `env-files.test.ts`'s. Each case runs git in a temporary repository.
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commitNamed, commitsNamed, commitsOutside, diffBetween, envFileHashes, fileAt, fileReadAt, filesAt, heldCommit, holdsCommit, pathsBetween, pathsDroppedSince, pathsOfCommit, pathsOfCommits, pathsSinceCleared, readsAt, takenWork, trailerValues, uncommittedPaths, worktreeHead } from "../src/daemon/commit-reads";
import { commitFile, git, traced } from "./repositories";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("the values of a trailer between two commits", () => {
  /** Commits one new file in the repository, each further word a paragraph of the message, and gives the commit. */
  const committer = (repo: string) => (file: string, ...message: string[]): string => {
    writeFileSync(join(repo, file), `${file}\n`);
    git(repo, "add", file);
    git(repo, "commit", "--quiet", ...message.flatMap((paragraph) => ["-m", paragraph]));
    return git(repo, "rev-parse", "HEAD").trim();
  };

  it("gives each value of the trailer the commits after the first and up to the second carry, the oldest first and each once, and none of a commit outside them, of another key or of a message's first paragraph", async () => {
    const { repo } = repository();
    const commit = committer(repo);
    const before = commit("a.txt", "chore: record a pass before the base", "IADD-Routing: 1-x\nIADD-Built-By: s-0");
    commit("b.txt", "fix: end the greeting");
    commit("c.txt", "chore: record the fix pass of round 1", "IADD-Routing: 1-x\nIADD-Built-By: s-1");
    commit("d.txt", "chore: record review round 2", "IADD-Routing: 1-x");
    commit("e.txt", "IADD-Built-By: s-subject", "A body that names IADD-Built-By: s-prose in a sentence.");
    commit("f.txt", "chore: record the fix pass of round 2", "IADD-Routing: 1-x\nIADD-Built-By: s-2");
    commit("f2.txt", "chore: record the fix pass of round 3", "IADD-Routing: 1-x\nIADD-Built-By: s-2");
    const gate = commit("g.txt", "chore: record the fix pass of round 4", "IADD-Routing: 1-x\nIADD-Built-By: s-3");
    commit("h.txt", "chore: record the fix pass of round 5", "IADD-Routing: 1-x\nIADD-Built-By: s-4");
    expect(await trailerValues(repo, [before], gate, ["IADD-Built-By"])).toEqual(["s-1", "s-2", "s-3"]);
    expect(await trailerValues(repo, [before], gate, ["IADD-Routing"])).toEqual(["1-x"]);
    expect(await trailerValues(repo, [gate], gate, ["IADD-Built-By"])).toEqual([]);
    await expect(trailerValues(repo, ["a".repeat(40)], gate, ["IADD-Built-By"])).rejects.toThrow();
  });

  it("reads no trailer of a commit that a merge brought onto the branch from another line", async () => {
    const { repo } = repository();
    const commit = committer(repo);
    const base = commit("a.txt", "chore: the base");
    git(repo, "checkout", "--quiet", "-b", "other");
    commit("o.txt", "chore: record the fix pass of round 1", "IADD-Routing: 1-other\nIADD-Built-By: s-other");
    git(repo, "checkout", "--quiet", "-");
    commit("b.txt", "chore: record the fix pass of round 1", "IADD-Routing: 2-this\nIADD-Built-By: s-this");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge the other line", "other");
    commit("c.txt", "chore: record the fix pass of round 2", "IADD-Routing: 2-this\nIADD-Built-By: s-later");
    expect(await trailerValues(repo, [base], git(repo, "rev-parse", "HEAD").trim(), ["IADD-Built-By"])).toEqual(["s-this", "s-later"]);
  });

  it("reads no trailer of a commit that a branch named as outside holds and a fast-forward or a rebase put on the line", async () => {
    const { repo } = repository();
    const commit = committer(repo);
    const base = commit("a.txt", "chore: the base");
    git(repo, "branch", "rebased");
    git(repo, "checkout", "--quiet", "-b", "release");
    commit("o.txt", "fix: another work item's fix pass", "IADD-Routing: 1-other\nIADD-Built-By: s-other");
    git(repo, "checkout", "--quiet", "-");
    git(repo, "merge", "--quiet", "release");
    commit("b.txt", "chore: record the fix pass of round 1", "IADD-Routing: 2-this\nIADD-Built-By: s-this");
    expect(await trailerValues(repo, [base, "release"], git(repo, "rev-parse", "HEAD").trim(), ["IADD-Built-By"])).toEqual(["s-this"]);

    git(repo, "checkout", "--quiet", "rebased");
    commit("c.txt", "chore: record the fix pass of round 1", "IADD-Routing: 3-rebased\nIADD-Built-By: s-rebased");
    git(repo, "rebase", "--quiet", "release");
    expect(await trailerValues(repo, [base, "release"], git(repo, "rev-parse", "HEAD").trim(), ["IADD-Built-By"])).toEqual(["s-rebased"]);
  });
});

describe("the work a branch took from another work item's branch before its base held it", () => {
  const KEYS = ["IADD-Routing", "AICD-Routing", "Seal-Routing"];
  /** Commits one new file in the repository, each further word a paragraph of the message or, opening with `--`, an option of the commit, and gives the commit. */
  const committer = (repo: string) => (file: string, ...message: string[]): string => {
    writeFileSync(join(repo, file), `${file}\n`);
    git(repo, "add", file);
    git(repo, "commit", "--quiet", ...message.flatMap((word) => (word.startsWith("--") ? [word] : ["-m", word])));
    return git(repo, "rev-parse", "HEAD").trim();
  };
  /** A repository whose `main` holds one commit, the base; a branch `a` from it whose two commits carry `IADD-Routing: 1-a`; and the branch `b` from the base, checked out, whose one commit carries `IADD-Routing: 2-b`. */
  function two() {
    const { repo } = repository();
    const commit = committer(repo);
    const base = commit("base.txt", "chore: the base");
    git(repo, "checkout", "--quiet", "-b", "a");
    const first = commit("a1.txt", "feat: a's first", "IADD-Routing: 1-a");
    const second = commit("a2.txt", "feat: a's second", "IADD-Routing: 1-a");
    git(repo, "checkout", "--quiet", "-b", "b", base);
    const own = commit("b.txt", "feat: b's own", "IADD-Routing: 2-b");
    return { repo, commit, base, first, second, own, head: () => git(repo, "rev-parse", "HEAD").trim() };
  }

  it("names the merge of another work item's branch as the commit that took it, with that branch's oldest commit and its work item (scenario 1)", async () => {
    const { repo, base, first, head } = two();
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge a", "a");
    const merge = head();
    expect(await takenWork(repo, [base, "main"], merge, "2-b", KEYS)).toEqual({ at: merge, commit: first, workItem: "1-a" });
    // The earlier key names a work item too, as the check reads it.
    git(repo, "checkout", "--quiet", "-b", "earlier", base);
    const committed = committer(repo)("e.txt", "feat: e", "Seal-Routing: 3-e");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge earlier", "earlier");
    expect(await takenWork(repo, [base, "main", "a"], head(), "2-b", KEYS)).toEqual({ at: head(), commit: committed, workItem: "3-e" });
    // The key of a commit written under the method's new name, AICD, names one as well (S2 and S11 of #1426).
    git(repo, "checkout", "--quiet", "-b", "aicd", base);
    const aicd = committer(repo)("c.txt", "feat: c", "AICD-Routing: 4-c");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge aicd", "aicd");
    expect(await takenWork(repo, [base, "main", "a", "earlier"], head(), "2-b", KEYS)).toEqual({ at: head(), commit: aicd, workItem: "4-c" });
    // Two keys on one commit are two values, as two `IADD-Routing:` trailers are: the one that names another work item than the branch's own is named.
    git(repo, "checkout", "--quiet", "-b", "both", base);
    const both = committer(repo)("d.txt", "feat: d", "IADD-Routing: 2-b\nAICD-Routing: 5-d");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "reset", "--quiet", "--hard", merge);
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge both", "both");
    expect(await takenWork(repo, [base, "main", "a"], head(), "2-b", KEYS)).toEqual({ at: head(), commit: both, workItem: "5-d" });
    await expect(takenWork(repo, ["nowhere"], merge, "2-b", KEYS)).rejects.toThrow();
  });

  it("names nothing the check passes: a merge of the base alone, a commit that names no work item, one its author did not commit, one that names the branch's own work item, and a merge that names another (scenario 2)", async () => {
    const { repo, commit, base, head } = two();
    git(repo, "checkout", "--quiet", "main");
    commit("main.txt", "fix: the base moves", "IADD-Routing: 9-landed");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    expect(await takenWork(repo, [base, "main"], head(), "2-b", KEYS)).toBeNull();
    const merged = (branch: string, ...message: string[]): string => {
      git(repo, "checkout", "--quiet", "-b", branch, base);
      commit(`${branch}.txt`, ...message);
      git(repo, "checkout", "--quiet", "b");
      git(repo, "reset", "--quiet", "--hard", "HEAD^1");
      git(repo, "merge", "--quiet", "--no-ff", "-m", `merge ${branch}`, branch);
      return head();
    };
    expect(await takenWork(repo, [base, "main"], merged("plain", "chore: no work item", "IADD-Routing: no work item"), "2-b", KEYS)).toBeNull();
    expect(await takenWork(repo, [base, "main"], merged("picked", "feat: a pick", "IADD-Routing: 1-a", "--author=Someone Else <else@owlery.invalid>"), "2-b", KEYS)).toBeNull();
    expect(await takenWork(repo, [base, "main"], merged("ours", "feat: b's second line", "IADD-Routing: 2-b"), "2-b", KEYS)).toBeNull();
    // A branch whose one commit of its own is a merge of the base that carries its work item's trailer, which the check reads no merge for.
    git(repo, "checkout", "--quiet", "-b", "merging", base);
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge main into merging", "-m", "IADD-Routing: 5-merging", "main");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "reset", "--quiet", "--hard", "HEAD^1");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge merging", "merging");
    expect(await takenWork(repo, [base, "main"], head(), "2-b", KEYS)).toBeNull();
  });

  it("still names the merge after the other work squash-merges into the base and the branch merges the base (scenario 3)", async () => {
    const { repo, base, first, head } = two();
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge a", "a");
    const merge = head();
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--squash", "a");
    git(repo, "commit", "--quiet", "-m", "feat: a, squashed (#1)");
    git(repo, "checkout", "--quiet", "b");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    expect(await takenWork(repo, [base, "main"], head(), "2-b", KEYS)).toEqual({ at: merge, commit: first, workItem: "1-a" });
  });

  it("names the taken commit itself where a branch with no commit of its own fast-forwards onto another work item's branch, and no work item is its own (scenario 4)", async () => {
    const { repo, base, first, second } = two();
    git(repo, "checkout", "--quiet", "-b", "c", base);
    git(repo, "merge", "--quiet", "--ff-only", "a");
    expect(await takenWork(repo, [base, "main"], second, null, KEYS)).toEqual({ at: first, commit: first, workItem: "1-a" });
  });
});

describe("the text of a file at a commit, for a caller a failed read must stop", () => {
  it("is the file's text, null where the commit holds nothing at the path, and git's words thrown where git cannot read the commit, which `fileAt` gives as null", async () => {
    const { repo } = repository();
    const commit = commitFile(repo, "a file.txt");
    expect([await fileReadAt(repo, commit, "a file.txt"), await fileReadAt(repo, commit, "none.txt")]).toEqual(["a file.txt\n", null]);
    const none = "0123456789".repeat(4);
    await expect(fileReadAt(repo, none, "a file.txt")).rejects.toThrow("fatal: not a tree object");
    expect(await fileAt(repo, none, "a file.txt")).toBeNull();
  });
});

describe("what a chain reads of a worktree", () => {
  it("gives the head whole, the commit a name gives, a shortened hash and a branch among them, and none for a name that names no commit", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    const second = commitFile(repo, "a.txt");
    expect(await worktreeHead(repo)).toBe(second);
    expect([await commitNamed(repo, second.slice(0, 7)), await commitNamed(repo, "main"), await commitNamed(repo, first)]).toEqual([second, second, first]);
    expect([await commitNamed(repo, "a".repeat(40)), await commitNamed(repo, "no-such-branch"), await commitNamed(repo, "--all")]).toEqual([null, null, null]);
  });

  it("gives each name the commit it names, whole, from one git process: a shortened hash and a whole one their commit, and a name the repository does not hold, a tree's name and a name that holds a line's end none", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    const second = commitFile(repo, "a.txt");
    const tree = commitOf(repo, "HEAD^{tree}");
    const short = second.slice(0, 7);
    const split = `${first}\n${second}`;
    let named = new Map<string, string | null>();
    const started = await traced(async () => {
      named = await commitsNamed(repo, [short, first, "0000000", tree, split, first]);
    });
    expect([...named]).toEqual([
      [short, second],
      [first, first],
      ["0000000", null],
      [tree, null],
      [split, null],
    ]);
    expect(started).toEqual([["cat-file", "--batch-check=%(objectname) %(objecttype)"]]);
    // No name asks git nothing.
    expect(await traced(async () => expect(await commitsNamed(repo, [])).toEqual(new Map()))).toEqual([]);
  });

  it("throws git's words where git refuses the folder before it reads the names, and more names than a pipe holds stop nothing", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-no-repository-"));
    const names = Array.from({ length: 4000 }, (_, at) => at.toString(16).padStart(40, "0"));
    try {
      await expect(commitsNamed(folder, names)).rejects.toThrow("not a git repository");
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("asks git each question about a base once for one step, and gives the same answer or throws the same error again, and gives a known name's commit without asking", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    const second = commitFile(repo, "a.txt");
    const reads = readsAt(repo, { name: "main", commit: first });
    const started = await traced(async () => {
      for (let ask = 0; ask < 2; ask++) {
        expect(await reads.commitNamed("main")).toBe(first);
        expect(await reads.commitNamed("HEAD")).toBe(second);
        expect(await reads.baseRef("main")).toBe("refs/heads/main");
        expect(await reads.sharedCommit("main", first)).toBe(first);
        expect(await reads.holdsCommit(second, first)).toBe(true);
        await expect(reads.holdsCommit(second, "a".repeat(40))).rejects.toThrow(/a{40}/u);
      }
    });
    expect(started.map((args) => args.slice(0, 2).join(" ")).sort()).toEqual(["for-each-ref --format=%(refname) %(symref)", "merge-base --is-ancestor", "merge-base --is-ancestor", "merge-base main", "rev-parse --verify"]);
    // Another step's reads ask again.
    expect(await readsAt(repo).commitNamed("main")).toBe(second);
  });

  it("says whether one commit holds another: itself and each of its ancestors, and no commit after it or beside it, and throws for a name that is no commit", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    const second = commitFile(repo, "a.txt");
    git(repo, "checkout", "--quiet", "-b", "beside", first);
    const beside = commitFile(repo, "b.txt");
    expect([await holdsCommit(repo, second, first), await holdsCommit(repo, second, second), await holdsCommit(repo, first, second), await holdsCommit(repo, second, beside)]).toEqual([true, true, false, false]);
    await expect(holdsCommit(repo, second, "a".repeat(40))).rejects.toThrow(/a{40}/u);
  });

  it("gives the commit an id names, whole, where another commit is or holds it, and none for one it does not hold, one the repository does not hold and a branch whose name reads as an id (S13 of #1948)", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    const second = commitFile(repo, "a.txt");
    git(repo, "checkout", "--quiet", "-b", "beside", first);
    const beside = commitFile(repo, "b.txt");
    expect([await heldCommit(repo, first, second), await heldCommit(repo, second, second), await heldCommit(repo, first.slice(0, 7), second)]).toEqual([first, second, first]);
    // The base now is a commit that leaves out the recorded one, as after a rewrite of the base.
    expect([await heldCommit(repo, beside, second), await heldCommit(repo, "a".repeat(40), second)]).toEqual([null, null]);
    const name = first.startsWith("feedbee") ? "deadbee" : "feedbee";
    git(repo, "branch", name, first);
    expect(await heldCommit(repo, name, second)).toBeNull();
  });

  it("lists each path with a change no commit holds, staged or not, and each untracked file, a moved file as both of its paths, and no ignored file and no committed one", async () => {
    const { repo } = repository();
    writeFileSync(join(repo, ".gitignore"), "ignored.txt\n");
    for (const file of ["staged.txt", "moved from.txt", "kept.txt"]) writeFileSync(join(repo, file), `${file}\n`);
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "three files");
    expect(await uncommittedPaths(repo)).toEqual([]);
    writeFileSync(join(repo, "README.md"), "changed\n");
    writeFileSync(join(repo, "staged.txt"), "staged, changed\n");
    git(repo, "add", "staged.txt");
    git(repo, "mv", "moved from.txt", "moved to.txt");
    mkdirSync(join(repo, "new folder"));
    writeFileSync(join(repo, "new folder", "untracked.txt"), "untracked\n");
    writeFileSync(join(repo, "ignored.txt"), "ignored\n");
    expect((await uncommittedPaths(repo)).sort()).toEqual(["README.md", "moved from.txt", "moved to.txt", "new folder/untracked.txt", "staged.txt"]);
  });

  it("hashes each .env file of the worktree, tracked, untracked or ignored, a link by its target, and none in a folder git ignores whole, none of another name and none a tracked file the worktree no longer holds (#547, Scope item 4)", async () => {
    const { repo } = repository();
    writeFileSync(join(repo, ".gitignore"), ".env\nnode_modules/\nnotes.log\n");
    for (const file of [".env.tracked", ".env.gone", ".envrc"]) writeFileSync(join(repo, file), `${file}\n`);
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "track two env files");
    rmSync(join(repo, ".env.gone"));
    mkdirSync(join(repo, "web", "deep"), { recursive: true });
    writeFileSync(join(repo, "web", "deep", ".env.local"), "untracked\n");
    writeFileSync(join(repo, ".env"), "ignored\n");
    writeFileSync(join(repo, "notes.log"), "ignored, of another name\n");
    symlinkSync(".env.tracked", join(repo, "web", ".env"));
    mkdirSync(join(repo, "node_modules"));
    writeFileSync(join(repo, "node_modules", ".env"), "package\n");
    const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
    expect(Object.fromEntries([...(await envFileHashes(repo))].sort())).toEqual({ ".env": sha("ignored\n"), ".env.tracked": sha(".env.tracked\n"), "web/.env": sha("link:.env.tracked"), "web/deep/.env.local": sha("untracked\n") });
  });

  it("lists the paths one commit changed, as the pull request check reads them: a path with a space whole, the first commit's files, none for a merge, and throws for a name that is no commit", async () => {
    const { repo } = repository();
    const first = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    mkdirSync(join(repo, "sub"));
    writeFileSync(join(repo, "sub", "b c.txt"), "b\n");
    writeFileSync(join(repo, "a.txt"), "a\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "two files");
    const two = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "main");
    commitFile(repo, "on-main.txt");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge work", "work");
    const merge = commitOf(repo, "HEAD");
    expect((await pathsOfCommit(repo, two)).sort()).toEqual(["a.txt", "sub/b c.txt"]);
    expect(await pathsOfCommit(repo, first)).toEqual(git(repo, "ls-tree", "-r", "--name-only", first).trim().split("\n"));
    expect(await pathsOfCommit(repo, merge)).toEqual([]);
    await expect(pathsOfCommit(repo, "a".repeat(40))).rejects.toThrow();
  });

  it("lists the paths the commits after one commit changed, each once, and what one commit changed against another: from the commit they last shared where asked, so what the base gained since is no part of it", async () => {
    const { repo } = repository();
    const base = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    commitFile(repo, "a.txt");
    writeFileSync(join(repo, "a.txt"), "a.txt, again\n");
    mkdirSync(join(repo, "sub"));
    writeFileSync(join(repo, "sub", "b c.txt"), "b\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "again");
    const head = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "main");
    const moved = commitFile(repo, "on-main.txt");
    expect((await pathsOfCommits(repo, base, head)).sort()).toEqual(["a.txt", "sub/b c.txt"]);
    expect(await pathsOfCommits(repo, head, head)).toEqual([]);
    await expect(pathsOfCommits(repo, "a".repeat(40), head)).rejects.toThrow();
    const since = await diffBetween(repo, "main", head, true);
    expect(since.paths.sort()).toEqual(["a.txt", "sub/b c.txt"]);
    expect(since.text).toContain("+a.txt, again\n");
    expect(since.text).not.toContain("on-main.txt");
    // Read between the two commits themselves, what the base gained reads as removed.
    const between = await diffBetween(repo, moved, head, false);
    expect(between.paths.sort()).toEqual(["a.txt", "on-main.txt", "sub/b c.txt"]);
    expect(between.text).toContain("-on-main.txt\n");
  });

  it("gives the paths at which the trees of two commits differ, whatever commits lie between them: a merge's own changes are among them, a moved file is both of its paths, a file a later commit took back is none, and it throws where a name is no commit", async () => {
    const { repo } = repository();
    const base = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    commitFile(repo, "kept.txt");
    commitFile(repo, "taken-back.txt");
    git(repo, "rm", "--quiet", "taken-back.txt");
    git(repo, "commit", "--quiet", "-m", "take it back");
    git(repo, "mv", "README.md", "moved.md");
    git(repo, "commit", "--quiet", "-m", "move the file");
    git(repo, "checkout", "--quiet", "main");
    commitFile(repo, "on-main.txt");
    git(repo, "checkout", "--quiet", "work");
    // A merge that changes a file of its own, which a walk of the commits leaves out.
    git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "main");
    writeFileSync(join(repo, "in-the-merge.txt"), "changed by the merge alone\n");
    git(repo, "add", "in-the-merge.txt");
    git(repo, "commit", "--quiet", "-m", "merge main");
    const head = commitOf(repo, "HEAD");
    expect((await pathsBetween(repo, base, head)).sort()).toEqual(["README.md", "in-the-merge.txt", "kept.txt", "moved.md", "on-main.txt"]);
    expect(await pathsOfCommits(repo, base, head)).not.toContain("in-the-merge.txt");
    expect((await pathsBetween(repo, head, base)).sort()).toEqual(["README.md", "in-the-merge.txt", "kept.txt", "moved.md", "on-main.txt"]);
    expect(await pathsBetween(repo, head, head)).toEqual([]);
    await expect(pathsBetween(repo, "a".repeat(40), head)).rejects.toThrow();
    await expect(pathsBetween(repo, base, "no-such-branch")).rejects.toThrow();
  });

  it("lists the paths of the branch's own commits after one commit, leaving out each commit the base holds, which a merge of the base brought", async () => {
    const { repo } = repository();
    const base = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    commitFile(repo, "own.txt");
    git(repo, "checkout", "--quiet", "main");
    commitFile(repo, "on-main.txt");
    git(repo, "checkout", "--quiet", "work");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "main");
    commitFile(repo, "after.txt");
    const head = commitOf(repo, "HEAD");
    expect((await pathsOfCommits(repo, base, head)).sort()).toEqual(["after.txt", "on-main.txt", "own.txt"]);
    expect((await pathsOfCommits(repo, base, head, commitOf(repo, "main"))).sort()).toEqual(["after.txt", "own.txt"]);
  });

  it("lists the commits of the branch's own after one commit, the oldest first, that change a path outside a folder, a commit that changes a path of the folder too among them, leaving out a commit of the folder alone, a merge, and each commit the base holds (S4)", async () => {
    const { repo } = repository();
    const base = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    mkdirSync(join(repo, "item"), { recursive: true });
    commitFile(repo, "item/target.txt");
    const target = commitOf(repo, "HEAD");
    commitFile(repo, "item/inside.txt");
    commitFile(repo, "outside.txt");
    const outside = commitOf(repo, "HEAD");
    writeFileSync(join(repo, "item/mixed.txt"), "mixed\n");
    writeFileSync(join(repo, "mixed-out.txt"), "mixed\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "both");
    const mixed = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "main");
    commitFile(repo, "on-main.txt");
    git(repo, "checkout", "--quiet", "work");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "main");
    commitFile(repo, "item/last.txt");
    const head = commitOf(repo, "HEAD");
    const shared = commitOf(repo, "main");
    expect(await commitsOutside(repo, target, head, shared, "item")).toEqual([outside, mixed]);
    // Without the base's commit named, the one the merge brought is among them, and the merge itself is not.
    const all = await commitsOutside(repo, target, head, null, "item");
    expect(all).toContain(shared);
    expect(all).toHaveLength(3);
    expect(await commitsOutside(repo, head, head, shared, "item")).toEqual([]);
    expect(await commitsOutside(repo, base, target, shared, "item")).toEqual([]);
    await expect(commitsOutside(repo, "a".repeat(40), head, shared, "item")).rejects.toThrow();
  });

  it("lists a commit of a side line whose merge took the tree of the other parent, which the branch's own commits include, as `pathsOfCommits` reads them (S4)", async () => {
    const { repo } = repository();
    git(repo, "checkout", "--quiet", "-b", "work");
    mkdirSync(join(repo, "item"), { recursive: true });
    commitFile(repo, "item/target.txt");
    const target = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "side");
    commitFile(repo, "side.txt");
    const side = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "work");
    commitFile(repo, "item/inside.txt");
    // The merge's tree is the work line's: it leaves `side.txt` out, so git's default history walk follows the work line alone.
    git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "side");
    git(repo, "rm", "--quiet", "-f", "side.txt");
    git(repo, "commit", "--quiet", "-m", "merge side, dropping its file");
    expect(await commitsOutside(repo, target, commitOf(repo, "HEAD"), null, "item")).toEqual([side]);
  });

  it("gives where a merge of the base after a cleared commit lapses its inspection, as the pull request check reads it: each path the head still changes whose content moved since the cleared commit and that a commit of the branch's own or a merge's resolution changed, naming the merge, or whose content on the base moved and the head does not hold, outside the folder given; then each path the base never moved whose change the head took back, and each path the base moved whose inspected change a commit of the branch's own or a merge's resolution took back to the base's content; none whose content git's own merge gave, none the head holds as the base holds it where the base moved it by git's own merge, and none the head holds as the base holds it by a commit of the branch's own where the cleared commit did not change the path; and each path that differs from the cleared commit where git names no fork", async () => {
    const { repo } = repository();
    const nine = (first: string, last: string): string => `${[first, "two", "three", "four", "five", "six", "seven", "eight", last].join("\n")}\n`;
    writeFileSync(join(repo, "shared.txt"), nine("one", "nine"));
    writeFileSync(join(repo, "kept.txt"), "kept\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "shared files");
    git(repo, "checkout", "--quiet", "-b", "work");
    commitFile(repo, "own.txt");
    writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine"));
    git(repo, "commit", "--quiet", "-am", "the branch's line");
    const cleared = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "main");
    writeFileSync(join(repo, "shared.txt"), nine("one", "nine, on the base"));
    writeFileSync(join(repo, "kept.txt"), "kept, on the base\n");
    writeFileSync(join(repo, "other.txt"), "other\n");
    mkdirSync(join(repo, "records"));
    writeFileSync(join(repo, "records", "notes.txt"), "notes\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "the base moves");
    /** A merge of `main` into a branch cut at the cleared commit, with git's options given, what the merge commit itself writes, and what the branch commits before the merge; gives the merge. */
    const merged = (name: string, options: string[], edit?: () => void, first?: () => void): string => {
      git(repo, "checkout", "--quiet", "-b", name, cleared);
      first?.();
      git(repo, "merge", "--quiet", "--no-ff", "--no-commit", ...options, "main");
      edit?.();
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "--no-edit");
      return commitOf(repo, "HEAD");
    };
    // A clean merge: the head holds the base's other paths as the base holds them, and `shared.txt` holds both hunks, which git's own merge gave.
    const clean = merged("clean", []);
    expect(await pathsSinceCleared(repo, cleared, clean, "main", "records", null)).toEqual([]);
    // A commit of the branch's own after the clean merge that changes `shared.txt` again, and one before a later clean merge of the base: each lapses it at `shared.txt`.
    git(repo, "checkout", "--quiet", "clean");
    writeFileSync(join(repo, "shared.txt"), nine("one, on the branch again", "nine, on the base"));
    git(repo, "commit", "--quiet", "-am", "the branch's line again");
    expect(await pathsSinceCleared(repo, cleared, commitOf(repo, "HEAD"), "main", "records", null)).toEqual([{ path: "shared.txt", on: "head" }]);
    const before = merged("before", [], undefined, () => {
      writeFileSync(join(repo, "shared.txt"), nine("one, on the branch again", "nine"));
      git(repo, "commit", "--quiet", "-am", "the branch's line again");
    });
    expect(git(repo, "show", `${before}:shared.txt`)).toBe(nine("one, on the branch again", "nine, on the base"));
    expect(await pathsSinceCleared(repo, cleared, before, "main", "records", null)).toEqual([{ path: "shared.txt", on: "head" }]);
    // A merge that keeps the branch's tree: each path the base changed outside the folder, which the head does not hold, and no path of the branch's own.
    const ours = merged("ours", ["-s", "ours"]);
    expect(await pathsSinceCleared(repo, cleared, ours, "main", "records", null)).toEqual([{ path: "kept.txt", on: "base" }, { path: "other.txt", on: "base" }, { path: "shared.txt", on: "base" }]);
    expect(await pathsSinceCleared(repo, cleared, ours, "main", "", null)).toContainEqual({ path: "records/notes.txt", on: "base" });
    expect(await pathsDroppedSince(repo, cleared, ours, "main", "records")).toEqual(["kept.txt", "other.txt", "shared.txt"]);
    expect(await pathsDroppedSince(repo, cleared, ours, "main", "records", ["shared.txt"])).toEqual(["shared.txt"]);
    expect(await pathsDroppedSince(repo, cleared, clean, "main", "records")).toEqual([]);
    // A merge commit that changes a file of the branch's own: its resolution, which names the merge.
    const edited = merged("edited", [], () => writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n"));
    expect(await pathsSinceCleared(repo, cleared, edited, "main", "records", null)).toEqual([{ path: "own.txt", on: "resolution", merge: edited }]);
    // A merge commit that removes a file the branch added: the head holds the path as the base does, which the base never changed.
    const removed = merged("removed", [], () => git(repo, "rm", "--quiet", "own.txt"));
    expect(await pathsSinceCleared(repo, cleared, removed, "main", "records", null)).toEqual([{ path: "own.txt", on: "head" }]);
    // A merge whose resolution writes the base's content over the change the cleared commit made, and a commit of the branch's own that writes it before a merge git made: the head holds the base's content either way, and the inspected change is gone.
    const theirs = merged("theirs", ["-X", "ours"], () => writeFileSync(join(repo, "shared.txt"), nine("one", "nine, on the base")));
    expect(git(repo, "show", `${theirs}:shared.txt`)).toBe(git(repo, "show", "main:shared.txt"));
    expect(await pathsSinceCleared(repo, cleared, theirs, "main", "records", null)).toEqual([{ path: "shared.txt", on: "resolution", merge: theirs }]);
    const takenBack = merged("taken-back", [], undefined, () => {
      writeFileSync(join(repo, "shared.txt"), nine("one", "nine, on the base"));
      git(repo, "commit", "--quiet", "-am", "the base's content ahead of the base");
    });
    expect(await pathsSinceCleared(repo, cleared, takenBack, "main", "records", null)).toEqual([{ path: "shared.txt", on: "head" }]);
    // The same commit at a path the cleared commit did not change, a cherry-pick of the base's own: nothing the inspector read is gone.
    const cherry = merged("cherry", [], undefined, () => {
      writeFileSync(join(repo, "other.txt"), "other\n");
      git(repo, "add", "other.txt");
      git(repo, "commit", "--quiet", "-m", "the base's file ahead of the base");
    });
    expect(await pathsSinceCleared(repo, cleared, cherry, "main", "records", null)).toEqual([]);
    // A merge of three parents, whose resolution cannot be read: it comes first, with no path.
    const octopus = commitOf(repo, git(repo, "commit-tree", `${clean}^{tree}`, "-p", cleared, "-p", "main", "-p", "main~1", "-m", "merge of three parents").trim());
    expect(await pathsSinceCleared(repo, cleared, octopus, "main", "records", null)).toEqual([{ path: null, on: "unread", merge: octopus, why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" }]);
    // The head itself is the cleared commit.
    expect(await pathsSinceCleared(repo, cleared, cleared, "main", "records", null)).toEqual([]);
    // A base that names no commit: the two trees are compared, as before a merge was read.
    expect(await pathsSinceCleared(repo, cleared, clean, "no-such-branch", "records", null)).toEqual(["kept.txt", "other.txt", "records/notes.txt", "shared.txt"].map((path) => ({ path, on: "head" })));
    await expect(pathsSinceCleared(repo, "a".repeat(40), clean, "main", "records", null)).rejects.toThrow();
  });

  it("gives a file's text as a commit holds it, whatever the worktree and the commits after it hold, and the files that commit holds directly in a folder, and none of either where the commit holds none", async () => {
    const { repo } = repository();
    mkdirSync(join(repo, "rounds", "deeper"), { recursive: true });
    for (const file of ["rounds/round-1.md", "rounds/round-2.md", "rounds/deeper/round-3.md"]) writeFileSync(join(repo, file), `${file}\n`);
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "records");
    const held = commitOf(repo, "HEAD");
    writeFileSync(join(repo, "rounds/round-1.md"), "changed in a later commit\n");
    writeFileSync(join(repo, "rounds/round-4.md"), "added in a later commit\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "later");
    writeFileSync(join(repo, "rounds/round-1.md"), "changed in the worktree\n");
    writeFileSync(join(repo, "rounds/round-9.md"), "untracked\n");
    expect([await fileAt(repo, held, "rounds/round-1.md"), await fileAt(repo, held, "rounds/round-4.md"), await fileAt(repo, held, "rounds/round-9.md")]).toEqual(["rounds/round-1.md\n", null, null]);
    expect(await fileAt(repo, "HEAD", "rounds/round-1.md")).toBe("changed in a later commit\n");
    expect(await filesAt(repo, held, "rounds")).toEqual(["rounds/deeper", "rounds/round-1.md", "rounds/round-2.md"]);
    expect([await filesAt(repo, held, "rounds/"), await filesAt(repo, held, "no-such-folder")]).toEqual([["rounds/deeper", "rounds/round-1.md", "rounds/round-2.md"], []]);
  });
});
