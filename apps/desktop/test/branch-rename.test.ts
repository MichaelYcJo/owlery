// layer: process
// The rename of a local branch (`src/daemon/branch-rename.ts`) on real git:
// what the branch is called after a rename git ended by itself, one a held
// lock stopped, and one a hook of the repository held until the limit ended
// git, and that the branch's commits stand in each. What a running daemon
// answers of it is `daemon-branch-rename.test.ts`'s.
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { branchHead } from "../src/daemon/branch-since-base";
import { renameBranch } from "../src/daemon/branch-rename";
import { at, hangingHook, NOT_ENDED, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git, runs } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitOf, repository, worktrees } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";

/** A repository with a worktree on `OLD`, a commit made there, and the reads a case compares. */
async function renaming() {
  const { repo, root } = repository();
  const { worktree } = await branchedWorktree({ folder: repo, title: "First name", root });
  const commit = commitFile(worktree, "work.txt");
  const said = (limitMs?: number): Promise<string | null> => renameBranch(repo, OLD, NEW, limitMs);
  return {
    repo,
    root,
    worktree,
    commit,
    rename: said,
    refused: (limitMs?: number): Promise<string> =>
      said(limitMs).then(
        (answer) => `not refused: ${String(answer)}`,
        (error: Error) => error.message,
      ),
    /** Each local branch but `main` with its commit, and the branch and the state of the worktree. */
    stands: () => ({
      branches: Object.fromEntries(git(repo, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads/owlery").trim().split("\n").filter((line) => line !== "").map((line) => line.split(" ") as [string, string])),
      on: worktrees(repo)[worktree],
      status: git(worktree, "status", "--porcelain"),
    }),
    /** Holds the lock of a file of a worktree's git folder until the case's end. */
    locks: (folder: string, file: string): void => writeFileSync(`${git(folder, "rev-parse", "--path-format=absolute", "--git-path", file).trim()}.lock`, ""),
  };
}

/** What stands where the branch bears a name whole: that branch alone, at the commit, with its worktree on it and nothing changed there. */
const whole = (name: string, commit: string) => ({ branches: { [name]: commit }, on: `refs/heads/${name}`, status: "" });

describe("a rename git ends by itself", () => {
  it("renames the branch while its worktree has it checked out: the worktree's HEAD names the new branch at the same commit, and the folder is the one it was", async () => {
    const { repo, worktree, commit, rename, stands } = await renaming();
    expect(await rename()).toBeNull();
    expect(stands()).toEqual(whole(NEW, commit));
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe(`refs/heads/${NEW}`);
    expect(await branchHead(repo, OLD)).toBeNull();
    expect(existsSync(join(worktree, "work.txt"))).toBe(true);
  });

  it("refuses a rename onto a branch that exists, with git's own sentence alone, and leaves both branches as they were (A2)", async () => {
    const { repo, commit, refused, stands } = await renaming();
    // The other branch holds this one's commit, as the new name of a rename would.
    const ahead = git(repo, "commit-tree", "-p", commit, "-m", "ahead", `${commit}^{tree}`).trim();
    git(repo, "branch", "--quiet", NEW, ahead);
    expect(await refused()).toBe(`fatal: a branch named '${NEW}' already exists`);
    expect(stands()).toEqual({ ...whole(OLD, commit), branches: { [OLD]: commit, [NEW]: ahead } });
  });

  it("says that the branch bears its new name, and what git did not say that it moved, where another process holds the lock of the config (A1)", async () => {
    const { repo, commit, rename, stands, locks } = await renaming();
    git(repo, "config", `branch.${OLD}.description`, "kept");
    locks(repo, "config");
    const said = await rename();
    expect(said).toContain(`The branch is now ${NEW}, but git did not say that it moved the branch's settings in the repository's config: `);
    expect(said).toContain("could not lock config file");
    expect(stands()).toEqual(whole(NEW, commit));
  });

  it("puts the branch back under its old name where another process holds the lock of its worktree's HEAD, and refuses with git's words (A3)", async () => {
    const { commit, refused, stands, worktree, locks } = await renaming();
    locks(worktree, "HEAD");
    const said = await refused();
    expect(said).toContain("HEAD.lock");
    expect(said).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(stands()).toEqual(whole(OLD, commit));
  });

  it("puts each worktree of the branch back on its old name where git moved one to the new name and could not move the other", async () => {
    const { repo, root, commit, refused, stands, locks } = await renaming();
    const other = join(root, "other");
    git(repo, "worktree", "add", "--quiet", "--force", other, OLD);
    locks(other, "HEAD");
    expect(await refused()).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(stands()).toEqual(whole(OLD, commit));
    expect(worktrees(repo)[other]).toBe(`refs/heads/${OLD}`);
  });

  it("puts a commit made on the branch while git renamed back on it, where git's own way back left the branch at the commit before", async () => {
    const { repo, worktree, commit, refused, stands } = await renaming();
    // The first call of the hook comes after git read the branch's commit and before it locks the branch, so the commit made there has git refuse and write back the one it read.
    const once = join(repo, ".git", "once");
    standIn(join(repo, ".git", "hooks", "reference-transaction"), `cat > /dev/null\nmkdir '${once}' 2>/dev/null || exit 0\ncd '${worktree}' && unset GIT_DIR && git commit --quiet --allow-empty -m meanwhile\nexit 0`);
    expect(await refused()).toContain(`expected ${commit}`);
    const { branches, on } = stands();
    expect(git(repo, "log", "-1", "--format=%s %P", OLD).trim()).toBe(`meanwhile ${commit}`);
    expect([Object.keys(branches), on]).toEqual([[OLD], `refs/heads/${OLD}`]);
  });

  it.each([
    ["git ends well", false],
    ["another process holds the lock of the config too", true],
  ])("names the branch of the old name that a commit made while neither name stood, beside the new one, where %s", async (_, locked) => {
    const { repo, worktree, commit, rename, stands, locks } = await renaming();
    if (locked) locks(repo, "config");
    const once = join(repo, ".git", "once");
    standIn(join(repo, ".git", "hooks", "reference-transaction"), `refs=$(cat)\nif ${at("committed", `refs/heads/${OLD}`)} && mkdir '${once}' 2>/dev/null; then cd '${worktree}' && unset GIT_DIR && git commit --quiet -m anew; fi\nexit 0`);
    const said = await rename();
    const { branches, on } = stands();
    expect([Object.keys(branches), branches[NEW], on]).toEqual([[OLD, NEW], commit, `refs/heads/${NEW}`]);
    expect(said).toContain(`The branch is now ${NEW}${locked ? ", but git did not say" : ". A branch"}`);
    expect(said).toContain(`. A branch ${OLD} stands again beside it, at the commit ${branches[OLD]!}.`);
  });
});

describe("a rename a hook of the repository holds until the limit ends git", () => {
  /** Renames under the short limit, and gives what it answered once every hook that hung has ended. */
  async function held(from: Awaited<ReturnType<typeof renaming>>, when: string, body?: string): Promise<{ said: string; refused: boolean }> {
    const { hung } = hangingHook(cleanups, from.repo, when, body);
    const answer = await from.rename(SHORT_LIMIT_MS).then(
      (said) => ({ said: String(said), refused: false }),
      (error: Error) => ({ said: error.message, refused: true }),
    );
    expect(hung()).toHaveLength(1);
    expect(hung().filter(runs)).toEqual([]);
    return answer;
  }

  it.each(["preparing", "prepared"] as const)("refuses where the hook hung in its %s phase, before git took the old name away, and the branch stands as it did (A4)", async (phase) => {
    const from = await renaming();
    expect(await held(from, at(phase, `refs/heads/${OLD}`))).toEqual({ said: NOT_ENDED, refused: true });
    expect(from.stands()).toEqual(whole(OLD, from.commit));
  });

  it("leaves the branch where it stands where its worktree was switched to another branch meanwhile, whose commit holds the branch's", async () => {
    const from = await renaming();
    const ahead = git(from.repo, "commit-tree", "-p", from.commit, "-m", "ahead", `${from.commit}^{tree}`).trim();
    git(from.repo, "branch", "--quiet", "other", ahead);
    // The hook that hangs is git's first call, and the switch's own calls run none.
    const first = at("preparing", `refs/heads/${OLD}`);
    expect(await held(from, first, `if ${first}; then (cd '${from.worktree}' && unset GIT_DIR && git -c core.hooksPath=/dev/null switch --quiet other); fi`)).toEqual({ said: NOT_ENDED, refused: true });
    expect(from.stands()).toEqual({ ...whole(OLD, from.commit), on: "refs/heads/other" });
  });

  it("puts the old name back at its commit where the hook hung once git had taken it away, with neither the hook nor one the configuration names run (A5)", async () => {
    const from = await renaming();
    // Git before 2.54 runs no hook of the configuration, and this one refuses each making of the old name.
    git(from.repo, "config", "hook.refuses.event", "reference-transaction");
    git(from.repo, "config", "hook.refuses.command", `refs=$(cat); case "$refs" in "0000000000000000000000000000000000000000 ${from.commit} refs/heads/${OLD}") exit 1 ;; esac; true`);
    expect(await held(from, at("committed", `refs/heads/${OLD}`))).toEqual({ said: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.`, refused: true });
    expect(from.stands()).toEqual(whole(OLD, from.commit));
  });

  it.each([
    ["neither name stands", at("committed", `refs/heads/${OLD}`), true],
    ["the new name stands and git keeps no log of HEAD", at("preparing", "HEAD"), false],
  ])("puts the old name back at a commit made after the rename read the branch and before git did, where %s", async (_, when, logs) => {
    const from = await renaming();
    if (!logs) {
      git(from.repo, "config", "core.logAllRefUpdates", "false");
      rmSync(git(from.worktree, "rev-parse", "--path-format=absolute", "--git-path", "logs/HEAD").trim());
    }
    const bin = join(from.root, "..", "commits-first-bin");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `PATH='${path}'\n[ "$1 $2" = "branch -m" ] && git -C '${from.worktree}' -c core.hooksPath=/dev/null commit --quiet --allow-empty -m between\nexec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => (process.env.PATH = path));
    expect((await held(from, when)).refused).toBe(true);
    const tip = commitOf(from.repo, `refs/heads/${OLD}`);
    expect(git(from.repo, "log", "-1", "--format=%s %P", OLD).trim()).toBe(`between ${from.commit}`);
    expect(from.stands()).toEqual(whole(OLD, tip));
  });

  it("names the branch's commit where a commit made meanwhile took the old name, and leaves both", async () => {
    const from = await renaming();
    // The commit stands on no other, since neither name does.
    const { said, refused } = await held(from, at("committed", `refs/heads/${OLD}`), `if ${at("committed", `refs/heads/${OLD}`)}; then (cd '${from.worktree}' && unset GIT_DIR && GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null git commit --quiet -m anew); fi`);
    const anew = commitOf(from.repo, `refs/heads/${OLD}`);
    expect({ said, refused }).toEqual({ said: `${NOT_ENDED}. The branch ${OLD} stands at the commit ${anew}, which does not hold the branch's commit ${from.commit}.`, refused: true });
    expect(git(from.repo, "cat-file", "-t", from.commit).trim()).toBe("commit");
  });

  it("leaves a branch of the new name that another process made meanwhile, and puts the old one back at its own commit", async () => {
    const from = await renaming();
    const main = commitOf(from.repo, "refs/heads/main");
    await held(from, at("committed", `refs/heads/${OLD}`), `if ${at("committed", `refs/heads/${OLD}`)}; then git -c core.hooksPath=/dev/null update-ref refs/heads/${NEW} ${main}; fi`);
    expect(from.stands()).toEqual({ ...whole(OLD, from.commit), branches: { [OLD]: from.commit, [NEW]: main } });
  });

  it.each(["preparing", "prepared"] as const)("puts the branch back where the hook hung in the %s phase of the move of the worktree's HEAD, with the new name made (A3)", async (phase) => {
    const from = await renaming();
    expect(await held(from, at(phase, "HEAD"))).toEqual({ said: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.`, refused: true });
    expect(from.stands()).toEqual(whole(OLD, from.commit));
  });

  it("answers that the branch bears its new name where the hook hung once the worktree's HEAD named it (A6)", async () => {
    const from = await renaming();
    expect(await held(from, at("committed", "HEAD"))).toEqual({ said: `The branch is now ${NEW}, but git did not say that it moved the branch's settings in the repository's config: ${NOT_ENDED}.`, refused: false });
    expect(from.stands()).toEqual(whole(NEW, from.commit));
  });

  it("names the branch's commit where the old name cannot be put back", async () => {
    const from = await renaming();
    // A branch under the old name's own keeps git from making it.
    const { said } = await held(from, at("committed", `refs/heads/${OLD}`), `if ${at("committed", `refs/heads/${OLD}`)}; then git -c core.hooksPath=/dev/null update-ref refs/heads/${OLD}/under ${from.commit}; fi`);
    expect(said).toContain(`${NOT_ENDED}. Owlery could not put the branch back under its name ${OLD}: `);
    expect(said).toContain(`The branch's commit is ${from.commit}.`);
  });
});
