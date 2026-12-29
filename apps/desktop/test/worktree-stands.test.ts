// layer: process
// Where a worktree stands and the commit of its files
// (`src/daemon/worktree-stands.ts`): the bounded commit of the paths given,
// with its limit and its signal, and the read of a worktree's head, its
// branch, what is under way in it and why it takes no commit. Each case
// runs git in a temporary repository.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { COMMIT_END_GRACE_MS } from "../src/daemon/bounded-git";
import { commitPaths, noCommitFrom, standsAt, whyNoCommit } from "../src/daemon/worktree-stands";
import { createWorktree } from "../src/daemon/worktrees";
import { recordReading } from "./recorded-times";
import { git, runs, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { leastSpan } from "./timer-bounds";
import { until } from "./waits";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("committing files of a worktree", () => {
  const WHO = "Owlery Test <test@owlery.invalid>, Owlery Test <test@owlery.invalid>";
  const TRAILER = "IADD-Routing: 1-x";
  /** How many commits the folder's branch holds. */
  const commitsIn = (folder: string): number => Number(git(folder, "rev-list", "--count", "HEAD"));
  /** The newest commit of the folder's branch: its subject, the rest of its message, who wrote and who committed it, and the paths it changed. */
  const newest = (folder: string) => ({
    subject: git(folder, "log", "-1", "--format=%s").trim(),
    body: git(folder, "log", "-1", "--format=%b").trim(),
    by: git(folder, "log", "-1", "--format=%an <%ae>, %cn <%ce>").trim(),
    paths: git(folder, "show", "--name-only", "--format=", "HEAD").trim().split("\n"),
  });
  /** What git says of the folder's changes, a line for each path. */
  const status = (folder: string): string[] => git(folder, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
  /** Writes a file of the folder, with the folders above it. */
  const write = (folder: string, path: string, text: string): void => {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  };

  it("commits the paths given together and nothing else: one commit that holds them, with the subject and the one trailer as its two paragraphs, under the person's identity, while a change staged beside them and one not staged stand as they stood", async () => {
    const { repo } = repository();
    write(repo, "agentory/threads/1-x/trail/rounds/round-1.md", "# Review round 1: 1-x\n");
    write(repo, "agentory/threads/1-x/decisions.md", "# Decisions and questions: 1-x\n");
    write(repo, "staged.txt", "staged\n");
    git(repo, "add", "staged.txt");
    write(repo, "README.md", "changed and not staged\n");
    await commitPaths(repo, "main", ["agentory/threads/1-x/trail/rounds/round-1.md", "agentory/threads/1-x/decisions.md"], "chore: record review round 1", [TRAILER]);
    expect(commitsIn(repo)).toBe(2);
    expect(newest(repo)).toEqual({ subject: "chore: record review round 1", body: TRAILER, by: WHO, paths: ["agentory/threads/1-x/decisions.md", "agentory/threads/1-x/trail/rounds/round-1.md"] });
    expect(status(repo)).toEqual([" M README.md", "A  staged.txt"]);
  });

  it("writes two trailers as the two lines of the commit's second paragraph, in the order given, and git reads each back as a trailer by its key", async () => {
    const { repo } = repository();
    write(repo, "agentory/threads/1-x/trail/rounds/round-1.md", "# Review round 1: 1-x\n");
    await commitPaths(repo, "main", ["agentory/threads/1-x/trail/rounds/round-1.md"], "chore: record the fix pass of round 1", [TRAILER, "IADD-Built-By: s-1"]);
    expect(newest(repo)).toMatchObject({ subject: "chore: record the fix pass of round 1", body: `${TRAILER}\nIADD-Built-By: s-1` });
    expect(git(repo, "log", "-1", "--format=%(trailers:key=IADD-Built-By,valueonly)").trim()).toBe("s-1");
    expect(git(repo, "log", "-1", "--format=%(trailers:key=IADD-Routing,valueonly)").trim()).toBe(TRAILER.slice("IADD-Routing: ".length));
  });

  it("commits one path alone, and of two paths the one that differs from the newest commit; where none differs it commits nothing", async () => {
    const { repo } = repository();
    write(repo, "agentory/threads/1-x/decisions.md", "one\n");
    write(repo, "agentory/threads/1-x/routing.md", "routing\n");
    await commitPaths(repo, "main", ["agentory/threads/1-x/decisions.md"], "chore: record a word", [TRAILER]);
    expect(newest(repo)).toMatchObject({ subject: "chore: record a word", body: TRAILER, paths: ["agentory/threads/1-x/decisions.md"] });
    expect(status(repo)).toEqual(["?? agentory/threads/1-x/routing.md"]);

    await commitPaths(repo, "main", ["agentory/threads/1-x/decisions.md", "agentory/threads/1-x/routing.md"], "chore: declare the routing", [TRAILER]);
    expect(commitsIn(repo)).toBe(3);
    expect(newest(repo)).toMatchObject({ subject: "chore: declare the routing", paths: ["agentory/threads/1-x/routing.md"] });

    await commitPaths(repo, "main", ["agentory/threads/1-x/decisions.md", "agentory/threads/1-x/routing.md"], "chore: nothing to carry", [TRAILER]);
    expect(commitsIn(repo)).toBe(3);
    expect(status(repo)).toEqual([]);
  });

  it("throws why the worktree takes no commit, on another branch than the one named, with nothing staged and nothing committed", async () => {
    const { repo } = repository();
    write(repo, "a.md", "a\n");
    write(repo, "b.md", "b\n");
    await expect(commitPaths(repo, "owlery/other", ["a.md", "b.md"], "chore: record", [TRAILER])).rejects.toThrow("the worktree is not on the branch owlery/other");
    expect(commitsIn(repo)).toBe(1);
    expect(status(repo)).toEqual(["?? a.md", "?? b.md"]);
  });

  it("throws git's words and takes every path out of the index again where a path names no file, and where a hook of the repository refuses the commit, so each file stands written and not staged", async () => {
    const { repo } = repository();
    write(repo, "a.md", "a\n");
    write(repo, "b.md", "b\n");
    await expect(commitPaths(repo, "main", ["a.md", "no-such.md"], "chore: record", [TRAILER])).rejects.toThrow("pathspec 'no-such.md' did not match any files");
    expect(status(repo)).toEqual(["?? a.md", "?? b.md"]);

    standIn(join(repo, ".git", "hooks", "pre-commit"), "echo 'the hook says no' >&2\nexit 1");
    await expect(commitPaths(repo, "main", ["a.md", "b.md"], "chore: record", [TRAILER])).rejects.toThrow("the hook says no");
    expect(commitsIn(repo)).toBe(1);
    expect(status(repo)).toEqual(["?? a.md", "?? b.md"]);
  });

  /** The limit the cases of a commit that does not end give, in milliseconds: long enough that git reaches the hook while other suites load the machine. */
  const LIMIT_MS = 2000;
  /**
   * Writes a program of the repository's at `path` below its folder, which
   * notes its process id in a file beside the repository and then runs
   * `body`, given that file where it is a function, and gives the ids noted
   * so far, its own first. The case's cleanup ends by its id each one that
   * still runs.
   */
  const program = (made: { base: string; repo: string }, path: string, body: string | ((noted: string) => string)): (() => number[]) => {
    const noted = join(made.base, `${path.replaceAll("/", "-")}-pids.txt`);
    standIn(join(made.repo, path), `echo $$ >> '${noted}'\n${typeof body === "string" ? body : body(noted)}`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    return started;
  };
  /** A body that waits for a file that never comes. */
  const never = (made: { base: string }): string => `while [ ! -e '${join(made.base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`;
  /** Waits until no process of the ids runs. */
  const gone = (started: () => number[]): Promise<true> => until(() => (started().some(runs) ? undefined : true), "the end of the programs' processes", { read: () => started().filter(runs) });
  /** The latest a commit that ended at its limit and the grace after the signal ends, as a timer that ran late would: the limit, the grace, and the shorter of the two once more. */
  const LATEST_MS = LIMIT_MS + COMMIT_END_GRACE_MS + Math.min(LIMIT_MS, COMMIT_END_GRACE_MS);
  /** How long the promise `start` gives took to settle, in milliseconds from before `start` is called, so the time holds each timer the call starts, and the words it was rejected with, or null where it resolved. */
  const timed = async (start: () => Promise<void>): Promise<{ took: number; said: string | null }> => {
    const from = Date.now();
    const said = await start().then(
      () => null,
      (error: Error) => error.message,
    );
    return { took: Date.now() - from, said };
  };

  it("ends a commit whose pre-commit hook never ends at the limit, and a git add whose clean filter never ends: each throws the command and the limit, no commit is made, each file stands written and not staged, no index.lock stands, and the program's process is gone", async () => {
    const made = repository();
    write(made.repo, "a.md", "a\n");
    const hook = program(made, ".git/hooks/pre-commit", never(made));
    const commit = await timed(() => commitPaths(made.repo, "main", ["a.md"], "chore: record", [TRAILER], { limitMs: LIMIT_MS }));
    expect(commit.said).toBe("git commit did not end in 2 seconds and was ended");
    recordReading("the milliseconds the commit took to end at its limit", commit.took);
    // The limit's one timer.
    expect(commit.took).toBeGreaterThanOrEqual(leastSpan(LIMIT_MS));
    // SIGTERM ends this hook, so no SIGKILL is waited for.
    expect(commit.took).toBeLessThan(LIMIT_MS + COMMIT_END_GRACE_MS);
    expect(hook()).toHaveLength(1);
    await gone(hook);
    expect(commitsIn(made.repo)).toBe(1);
    expect(status(made.repo)).toEqual(["?? a.md"]);
    expect(existsSync(join(made.repo, ".git", "index.lock"))).toBe(false);

    const filtered = repository("filtered");
    write(filtered.repo, "a.md", "a\n");
    const filter = program(filtered, ".git/never-filter", never(filtered));
    git(filtered.repo, "config", "filter.never.clean", join(filtered.repo, ".git", "never-filter"));
    write(filtered.repo, ".git/info/attributes", "a.md filter=never\n");
    const add = await timed(() => commitPaths(filtered.repo, "main", ["a.md"], "chore: record", [TRAILER], { limitMs: LIMIT_MS }));
    expect(add.said).toBe("git add did not end in 2 seconds and was ended");
    recordReading("the milliseconds the add took to end at its limit", add.took);
    expect(add.took).toBeLessThan(LIMIT_MS + COMMIT_END_GRACE_MS);
    expect(filter()).toHaveLength(1);
    await gone(filter);
    expect(commitsIn(filtered.repo)).toBe(1);
    expect(status(filtered.repo)).toEqual(["?? a.md"]);
    expect(existsSync(join(filtered.repo, ".git", "index.lock"))).toBe(false);
  });

  it("ends a commit whose pre-commit hook ignores SIGTERM by SIGKILL to its group after the grace: it throws the command and the limit, no commit is made, the file stands written and not staged, no index.lock stands, and the hook's process is gone", async () => {
    const made = repository();
    write(made.repo, "a.md", "a\n");
    const hook = program(made, ".git/hooks/pre-commit", `trap '' TERM\n${never(made)}`);
    const commit = await timed(() => commitPaths(made.repo, "main", ["a.md"], "chore: record", [TRAILER], { limitMs: LIMIT_MS }));
    expect(commit.said).toBe("git commit did not end in 2 seconds and was ended");
    // The limit's timer, and the grace's timer after the signal.
    recordReading("the milliseconds the commit took to end at its limit and the grace after the signal", commit.took);
    expect(commit.took).toBeGreaterThanOrEqual(leastSpan(LIMIT_MS, COMMIT_END_GRACE_MS));
    // The grace comes after the signal, and not later: a timer that ran late would still end the commit before the hook's own end, which never comes.
    expect(commit.took).toBeLessThan(LATEST_MS);
    // Git exits at SIGTERM and the hook does not, so where no SIGKILL reached the group the hook would still run here.
    await gone(hook);
    expect(commitsIn(made.repo)).toBe(1);
    expect(status(made.repo)).toEqual(["?? a.md"]);
    expect(existsSync(join(made.repo, ".git", "index.lock"))).toBe(false);
  });

  it("ends a commit whose pipe a process in a session of its own holds open: once git has exited and the SIGKILL was sent, it throws the command and the limit, and no commit is made", async () => {
    const made = repository();
    write(made.repo, "a.md", "a\n");
    // The hook starts a `sleep` in a session of its own, outside git's group, which holds git's stderr, and notes its id after the hook's.
    const holder = `$p = fork; if ($p) { open(F, ">>", $ARGV[0]); print F "$p\\n"; close(F); exit 0 } setsid; exec "sleep", "60"`;
    const hook = program(made, ".git/hooks/pre-commit", (noted) => `perl -MPOSIX -e '${holder}' '${noted}'\n${never(made)}`);
    const commit = await timed(() => commitPaths(made.repo, "main", ["a.md"], "chore: record", [TRAILER], { limitMs: LIMIT_MS }));
    expect(commit.said).toBe("git commit did not end in 2 seconds and was ended");
    recordReading("the milliseconds the commit took to end at its limit, with a process of the hook out of its group", commit.took);
    // The commit settles at the SIGKILL after the grace, and not later: a timer that ran late would settle before the holder's sleep of a minute all the same.
    expect(commit.took).toBeLessThan(LATEST_MS);
    // A commit that waited for the pipe would settle only after the holder's sleep of a minute, once the holder no longer runs, and is cut at the layer's case limit first.
    const [own, held] = hook();
    expect(held === undefined ? false : runs(held)).toBe(true);
    await gone(() => (own === undefined ? [] : [own]));
    expect(commitsIn(made.repo)).toBe(1);
    expect(status(made.repo)).toEqual(["?? a.md"]);
  });

  it("keeps a commit that was made before it was ended: a post-commit hook that never ends leaves the commit of the paths on the branch, nothing staged, and commitPaths returns", async () => {
    const made = repository();
    write(made.repo, "a.md", "a\n");
    write(made.repo, "b.md", "b\n");
    const hook = program(made, ".git/hooks/post-commit", never(made));
    expect((await timed(() => commitPaths(made.repo, "main", ["a.md", "b.md"], "chore: record", [TRAILER], { limitMs: LIMIT_MS }))).said).toBeNull();
    await gone(hook);
    expect(commitsIn(made.repo)).toBe(2);
    expect(newest(made.repo)).toMatchObject({ subject: "chore: record", body: TRAILER, paths: ["a.md", "b.md"] });
    expect(status(made.repo)).toEqual([]);
  });

  it("ends the commit under way where the caller's signal fires, as at the limit, and starts nothing where it fired before: each throws that the commit was ended, no commit is made and the file stands written and not staged", async () => {
    const made = repository();
    write(made.repo, "a.md", "a\n");
    const hook = program(made, ".git/hooks/pre-commit", never(made));
    const ending = new AbortController();
    const commit = timed(() => commitPaths(made.repo, "main", ["a.md"], "chore: record", [TRAILER], { ended: ending.signal }));
    await until(() => (hook().length === 1 ? true : undefined), "the hook's start", { read: hook });
    const endedAt = Date.now();
    ending.abort();
    expect((await commit).said).toBe("the commit was ended");
    const took = Date.now() - endedAt;
    recordReading("the milliseconds the commit took to end at the caller's signal", took);
    expect(took).toBeLessThan(COMMIT_END_GRACE_MS);
    await gone(hook);
    expect(commitsIn(made.repo)).toBe(1);
    expect(status(made.repo)).toEqual(["?? a.md"]);
    expect(existsSync(join(made.repo, ".git", "index.lock"))).toBe(false);

    const early = repository("early");
    write(early.repo, "a.md", "a\n");
    const quick = program(early, ".git/hooks/pre-commit", "exit 0");
    await expect(commitPaths(early.repo, "main", ["a.md"], "chore: record", [TRAILER], { ended: AbortSignal.abort() })).rejects.toThrow("the commit was ended");
    expect(quick()).toEqual([]);
    expect(commitsIn(early.repo)).toBe(1);
    expect(status(early.repo)).toEqual(["?? a.md"]);
  });
});

describe("what a chain reads of a worktree", () => {
  /** What the commands of today print of where a worktree stands, one command each: its head, the ref HEAD names in full and in short, and the base's commit, each null where its command fails or was not asked. */
  function standsToday(worktree: string, base?: string): { head: string | null; full: string | null; short: string | null; base: string | null } {
    const printed = (...args: string[]): string | null => {
      try {
        return git(worktree, ...args).trim() || null;
      } catch {
        return null;
      }
    };
    return { head: printed("rev-parse", "--verify", "HEAD^{commit}"), full: printed("symbolic-ref", "--quiet", "HEAD"), short: printed("symbolic-ref", "--quiet", "--short", "HEAD"), base: base === undefined ? null : printed("rev-parse", "--verify", "--quiet", `${base}^{commit}`) };
  }

  it("reads where a worktree stands as the commands of today read it: on a branch, on one that names another, beside a tag and a remote's HEAD of its name, on a remote's ref, detached, and with a base's commit", async () => {
    const { repo } = repository();
    const start = commitOf(repo, "HEAD");
    const states: [name: string, bring: () => void, base?: string][] = [
      ["on its branch", () => undefined, "main"],
      ["on a branch that names another", () => {
        git(repo, "symbolic-ref", "refs/heads/alias", "refs/heads/main");
        git(repo, "symbolic-ref", "HEAD", "refs/heads/alias");
      }],
      ["on a branch that shares a tag's name", () => {
        git(repo, "checkout", "--quiet", "-b", "feat");
        git(repo, "tag", "feat");
      }, "main"],
      // The strict short name is `heads/feat` here, and `symbolic-ref --short` prints `feat`.
      ["on a branch beside a remote's HEAD of its name", () => {
        git(repo, "tag", "-d", "feat");
        git(repo, "update-ref", "refs/remotes/feat/main", start);
        git(repo, "symbolic-ref", "refs/remotes/feat/HEAD", "refs/remotes/feat/main");
      }],
      ["on a remote's ref", () => {
        git(repo, "update-ref", "refs/remotes/origin/y", start);
        git(repo, "symbolic-ref", "HEAD", "refs/remotes/origin/y");
      }, "feat"],
      ["detached", () => void git(repo, "checkout", "--quiet", "--detach", "main"), "feat"],
    ];
    for (const [name, bring, base] of states) {
      bring();
      expect(await standsAt(repo, base), name).toEqual({ ...standsToday(repo, base), under: null });
    }
    expect(await standsAt(repo)).toMatchObject({ full: null, short: null });
    git(repo, "checkout", "--quiet", "feat");
    expect(await standsAt(repo)).toMatchObject({ full: "refs/heads/feat", short: "feat" });
    // A name git would read as a range, an option or another name is not asked, and the rest is read.
    for (const base of ["main..feat", "-v", "main@{1}", "main~1"]) expect(await standsAt(repo, base), base).toEqual({ ...standsToday(repo), under: null });
  });

  it("reads what is under way in a linked worktree as its refusal names it, and why it takes no commit, as the commands of today say it, for each operation git keeps a mark of", async () => {
    const made = repository();
    const worktree = (await createWorktree({ folder: made.repo, title: "Under way", root: made.root })).worktree;
    git(worktree, "switch", "--quiet", "-c", "owlery/under-way");
    const marked = (name: string): string => git(worktree, "rev-parse", "--path-format=absolute", "--git-path", name).trim();
    expect([(await standsAt(worktree))?.under, await whyNoCommit(worktree, "owlery/under-way"), await whyNoCommit(worktree, "main")]).toEqual([null, null, "the worktree is not on the branch main"]);
    const marks: [mark: string, folder: boolean, words: string][] = [
      ["rebase-merge", true, "a rebase"],
      ["rebase-apply", true, "a rebase or a `git am`"],
      ["MERGE_HEAD", false, "a merge"],
      ["CHERRY_PICK_HEAD", false, "a cherry-pick"],
      ["REVERT_HEAD", false, "a revert"],
    ];
    for (const [mark, folder, words] of marks) {
      if (folder) mkdirSync(marked(mark));
      else writeFileSync(marked(mark), `${commitOf(worktree, "HEAD")}\n`);
      expect([(await standsAt(worktree))?.under, await whyNoCommit(worktree, "owlery/under-way")], mark).toEqual([words, `${words} is under way in the worktree`]);
      rmSync(marked(mark), { recursive: true, force: true });
    }
    // The main checkout's own marks are not the linked worktree's.
    writeFileSync(join(made.repo, ".git", "MERGE_HEAD"), `${commitOf(made.repo, "HEAD")}\n`);
    expect([(await standsAt(worktree))?.under, (await standsAt(made.repo))?.under]).toEqual([null, "a merge"]);
  });

  it("asks the commands of today where one process cannot say where a worktree stands: a HEAD on a branch with no commit, a base's name that names nothing, and a folder that is gone", async () => {
    const { base, repo } = repository();
    git(repo, "checkout", "--quiet", "--orphan", "owlery/unborn");
    expect(await standsAt(repo)).toBeNull();
    // A branch with no commit yet takes the commit that makes it, as `symbolic-ref` says.
    expect([await whyNoCommit(repo, "owlery/unborn"), await whyNoCommit(repo, "main")]).toEqual([null, "the worktree is not on the branch main"]);
    git(repo, "checkout", "--quiet", "--force", "main");
    expect(await standsAt(repo, "no-such-branch")).toBeNull();
    expect(await standsAt(repo)).toEqual({ ...standsToday(repo), under: null });
    const gone = join(base, "gone");
    expect(await standsAt(gone)).toBeNull();
    // Git cannot start in a folder that is gone, and the words are those `git rev-parse --git-path` gets there.
    expect(await whyNoCommit(gone, "main")).toMatch(/ENOENT/u);
    // Git gave no answer there, so a later read may find that the worktree takes a commit, and another branch checked out is an answer.
    expect([await noCommitFrom(gone, "main", null), await noCommitFrom(repo, "other", null)]).toEqual([{ why: expect.stringMatching(/ENOENT/u) as string, unread: true }, { why: "the worktree is not on the branch other" }]);
  });

  it("reads where a worktree stands, and why it takes no commit, with one git process", async () => {
    const { repo } = repository();
    const head = commitOf(repo, "HEAD");
    const started = await traced(async () => {
      expect(await whyNoCommit(repo, "main")).toBeNull();
      expect(await standsAt(repo, "main")).toEqual({ head, full: "refs/heads/main", short: "main", under: null, base: head });
    });
    expect(started.map((args) => args[0])).toEqual(["rev-parse", "rev-parse"]);
  });
});
