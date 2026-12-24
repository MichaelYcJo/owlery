// layer: process
// The making of a work item's branch (`src/daemon/branch-making.ts`) on real
// git: the branch a switch makes, what is left of one a hook of the
// repository refused, or held until the limit or the daemon's close ended
// git, at each point of the switch, and that no state loses a commit. What a
// running daemon answers of it is `daemon-branch-making.test.ts`'s, and the
// branch that tracks a remote's `worktrees.test.ts`'s.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { setGitLimit } from "../src/daemon/bounded-git";
import { BranchNotMade, makeBranch } from "../src/daemon/branch-making";
import { branchHead } from "../src/daemon/branch-since-base";
import { createWorktree } from "../src/daemon/worktrees";
import { at, gitThat, hangingHook, hangingProgram, notEnded, SHORT_LIMIT_MS } from "./hanging-hook";
import { commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  setGitLimit();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const MADE = "owlery/made";
/** The line git gives a `reference-transaction` hook of the worktree's `HEAD` as the switch points it at the branch. */
const HEAD_ON_IT = `ref:refs/heads/${MADE} HEAD`;

/** A worktree a creation made with no branch picked: its `HEAD` detached at the base commit, which `main` holds. */
async function detached(made: { repo: string; root: string }, title: string) {
  return (await createWorktree({ folder: made.repo, title, root: made.root })).worktree;
}

/** The path of a file or folder in a worktree's own git folder, whole. */
const gitPath = (worktree: string, name: string): string => git(worktree, "rev-parse", "--path-format=absolute", "--git-path", name).trim();

describe("making the branch of a work item with no branch yet", () => {
  it("makes the branch at the commit the worktree's HEAD is detached at and puts the worktree on it, with the worktree's files as they were", async () => {
    const made = repository();
    const worktree = await detached(made, "Detached");
    const lone = commitFile(worktree, "lone.txt");
    writeFileSync(join(worktree, "loose.txt"), "not committed\n");
    await makeBranch(worktree, "owlery/made");
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/made");
    expect(commitOf(made.repo, "refs/heads/owlery/made")).toBe(lone);
    expect(git(worktree, "status", "--porcelain")).toBe("?? loose.txt\n");
  });

  it("refuses with git's words where a rebase is under way in the worktree, and makes no branch", async () => {
    const made = repository();
    const worktree = await detached(made, "Rebasing");
    commitFile(worktree, "lone.txt");
    mkdirSync(gitPath(worktree, "rebase-merge"));
    await expect(makeBranch(worktree, "owlery/made")).rejects.toThrow("cannot switch branch while rebasing");
    expect(await branchHead(made.repo, "owlery/made")).toBeNull();
    expect(git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("HEAD");
  });

  /**
   * Runs `makeBranch` with a `git` before the real one on the path, which
   * runs the shell lines `instead` in place of a `git switch`, with `real`
   * the real git and `$4` the branch's name, and the real git for every
   * other command.
   */
  async function makeBranchWith(base: string, worktree: string, instead: string): Promise<void> {
    const bin = join(base, "switch-bin");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `real() { PATH='${path}' git "$@"; }\nif [ "$1" = switch ]; then\n  ${instead}\n  exit $?\nfi\nreal "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    await makeBranch(worktree, "owlery/made");
    process.env.PATH = path;
  }

  it("moves the branch on to a commit made in the worktree between git's read of HEAD and its switch onto the branch, which the switch leaves off the branch", async () => {
    const made = repository();
    const worktree = await detached(made, "Racing");
    const lone = commitFile(worktree, "lone.txt");
    // The order git 2.54 gives where a commit lands while it switches: the switch reads HEAD, the commit lands on the detached HEAD, and the switch makes the branch at the commit it read and points HEAD at it.
    await makeBranchWith(made.base, worktree, `read=$(real rev-parse HEAD) && real commit --quiet --allow-empty -m racing && real branch "$4" "$read" && real symbolic-ref -m "checkout: moving from $read to $4" HEAD "refs/heads/$4"`);
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/made");
    expect(git(worktree, "log", "--format=%s %P", "-1", "refs/heads/owlery/made").trim()).toBe(`racing ${lone}`);
    expect(git(worktree, "status", "--porcelain")).toBe("");
  });

  it("leaves the branch where a commit landed on it after the switch, and moves it back to no commit HEAD's reflog names", async () => {
    const made = repository();
    const worktree = await detached(made, "After");
    const lone = commitFile(worktree, "lone.txt");
    await makeBranchWith(made.base, worktree, `real switch "$2" "$3" "$4" && real commit --quiet --allow-empty -m after`);
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/made");
    expect(git(worktree, "log", "--format=%s %P", "-1", "refs/heads/owlery/made").trim()).toBe(`after ${lone}`);
  });
});

/** A repository with a worktree that stands detached at a commit made there, and the making of its branch. */
async function making() {
  const made = repository();
  const worktree = await detached(made, "Detached");
  const commit = commitFile(worktree, "work.txt");
  return {
    ...made,
    worktree,
    commit,
    /** What the making gave: null, git's words where the branch is made, or `not made:` with why, and `ended` where git was ended. */
    make: (ended?: AbortSignal): Promise<string | null> => makeBranch(worktree, MADE, ended).catch((error: Error) => `not made${error instanceof BranchNotMade && error.ended ? ", ended" : ""}: ${error.message}`),
    /** The commit of the branch, what the worktree's `HEAD` names, its commit and its changes. */
    stands: async () => [await branchHead(made.repo, MADE), git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim(), commitOf(worktree, "HEAD"), git(worktree, "status", "--porcelain")],
  };
}

describe("a branch git did not finish making", () => {
  it("is made where the worktree is on it, and git's words are given: a `post-checkout` hook that refuses, and one that does not end (D1)", async () => {
    for (const hangs of [false, true]) {
      const from = await making();
      const hook = join(from.repo, ".git", "hooks", "post-checkout");
      const hung = hangs ? hangingProgram(cleanups, hook, join(from.base, "hung.txt")) : undefined;
      if (hung === undefined) standIn(hook, 'echo "refused by the hook" >&2\nexit 3');
      setGitLimit(SHORT_LIMIT_MS);
      expect(await from.make()).toBe(hangs ? notEnded("switch") : "refused by the hook");
      expect(await from.stands()).toEqual([from.commit, MADE, from.commit, ""]);
      expect(await hung?.ended()).toBe(hangs ? 1 : undefined);
    }
  });

  it("is taken away again, with the hooks off, where the worktree is not on it: a hook that refuses the move of its HEAD and every removal, and one that does not end there (D2)", async () => {
    for (const hangs of [false, true]) {
      const from = await making();
      const hung = hangs ? hangingHook(cleanups, from.repo, at("prepared", HEAD_ON_IT)) : undefined;
      if (hung === undefined) standIn(join(from.repo, ".git", "hooks", "reference-transaction"), `case "$(cat)" in *"${HEAD_ON_IT}"|*" 0000000000000000000000000000000000000000 refs/heads/"*) echo "kept by the hook" >&2; exit 1 ;; esac\nexit 0`);
      setGitLimit(SHORT_LIMIT_MS);
      expect(await from.make()).toMatch(hangs ? new RegExp(`^not made, ended: ${notEnded("switch")}$`, "u") : /^not made: kept by the hook\n[^]*$/u);
      expect(await from.stands()).toEqual([null, "HEAD", from.commit, ""]);
      expect(await hung?.ended()).toBe(hangs ? 1 : undefined);
    }
  });

  it("changes nothing where git made no branch: a hook that refuses the branch's own ref, and one that does not end there (D3)", async () => {
    for (const hangs of [false, true]) {
      const from = await making();
      if (hangs) hangingHook(cleanups, from.repo, at("prepared", `refs/heads/${MADE}`));
      else standIn(join(from.repo, ".git", "hooks", "reference-transaction"), 'cat > /dev/null\necho "kept by the hook" >&2\nexit 1');
      setGitLimit(SHORT_LIMIT_MS);
      expect(await from.make()).toContain(hangs ? `not made, ended: ${notEnded("switch")}` : "not made: kept by the hook");
      expect(await from.stands()).toEqual([null, "HEAD", from.commit, ""]);
    }
  });

  it("loses no commit made in the worktree while git was held: it is on the branch where the worktree is on it, and otherwise the worktree's HEAD still names it (D6)", async () => {
    const [on, off] = [await making(), await making()];
    const hung = [hangingProgram(cleanups, join(on.repo, ".git", "hooks", "post-checkout"), join(on.base, "hung.txt")), hangingHook(cleanups, off.repo, at("preparing", HEAD_ON_IT))];
    setGitLimit(SHORT_LIMIT_MS);
    const makings = [on, off].map(({ make }) => make());
    await until(() => (hung.every((each) => each.hung().length === 1) ? true : undefined), "both hooks that hang");
    const commits = [on, off].map(({ worktree }) => (git(worktree, "-c", "core.hooksPath=/dev/null", "commit", "--quiet", "--allow-empty", "-m", "meanwhile"), commitOf(worktree, "HEAD")));
    expect(await Promise.all(makings)).toEqual([notEnded("switch"), `not made, ended: ${notEnded("switch")}`]);
    expect([await on.stands(), await off.stands()]).toEqual([[commits[0], MADE, commits[0], ""], [null, "HEAD", commits[1], ""]]);
  });

  it("names the branch where it cannot be taken away again, and leaves a branch another process made of the name (D2, D3)", async () => {
    const [kept, others] = [await making(), await making()];
    standIn(join(kept.repo, ".git", "hooks", "reference-transaction"), `case "$(cat)" in *"${HEAD_ON_IT}") echo "kept by the hook" >&2; exit 1 ;; esac\nexit 0`);
    git(others.repo, "branch", "--quiet", MADE, others.commit);
    expect(await others.make()).toBe(`not made: fatal: a branch named '${MADE}' already exists`);
    expect(await others.stands()).toEqual([others.commit, "HEAD", others.commit, ""]);
    gitThat(cleanups, kept.base, '[ "$1 $2" = "update-ref -d" ]', "refuse");
    expect(await kept.make()).toContain(` The branch ${MADE} still stands at the commit ${kept.commit}, and Owlery could not remove it: kept by the stand-in.`);
    expect(await kept.stands()).toEqual([kept.commit, "HEAD", kept.commit, ""]);
  });

  it("stays where another worktree was put on it before it was taken away again, and is named with that worktree's folder (D2)", async () => {
    const from = await making();
    const other = await detached(from, "Other");
    // The hook puts the other worktree on the branch, with no hook of its own, and then refuses the move of this one's HEAD.
    standIn(join(from.repo, ".git", "hooks", "reference-transaction"), `case "$(cat)" in *"${HEAD_ON_IT}") unset GIT_DIR; git -C '${other}' -c core.hooksPath=/dev/null symbolic-ref HEAD refs/heads/${MADE}; echo "kept by the hook" >&2; exit 1 ;; esac\nexit 0`);
    expect(await from.make()).toContain(` The branch ${MADE} stands at the commit ${from.commit}, checked out in ${other}.`);
    expect([await from.stands(), git(other, "symbolic-ref", "HEAD").trim()]).toEqual([[from.commit, "HEAD", from.commit, ""], `refs/heads/${MADE}`]);
  });

  it("is ended by the caller's signal and answered the same way, and is not begun where the signal fired before (E1, E5)", async () => {
    const from = await making();
    const hung = hangingProgram(cleanups, join(from.repo, ".git", "hooks", "post-checkout"), join(from.base, "hung.txt"));
    const ending = new AbortController();
    ending.abort();
    expect(await from.make(ending.signal)).toBe("not made, ended: git switch was ended as Owlery's daemon closed");
    expect([await from.stands(), hung.hung()]).toEqual([[null, "HEAD", from.commit, ""], []]);
    const later = new AbortController();
    const made = from.make(later.signal);
    await until(() => (hung.hung().length === 1 ? true : undefined), "the hook that hangs");
    later.abort();
    expect(await made).toBe("git switch was ended as Owlery's daemon closed");
    expect([await from.stands(), await hung.ended()]).toEqual([[from.commit, MADE, from.commit, ""], 1]);
  });
});
