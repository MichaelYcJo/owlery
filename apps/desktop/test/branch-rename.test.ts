// layer: process
// The rename of a local branch (`src/daemon/branch-rename.ts`) on real git:
// what the branch is called after a rename git ended by itself, one a held
// lock stopped, and one a hook of the repository held until the limit ended
// git, and that the branch's commits stand in each. What a running daemon
// answers of it is `daemon-branch-rename.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { branchHead } from "../src/daemon/branch-since-base";
import { renameBranch } from "../src/daemon/branch-rename";
import { at, hangingHook, NOT_ENDED, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git, runs } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { cleanups, commitOf, repository, worktrees } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";

/** The test of the shell for a `git branch -m` to the name. */
const movesTo = (name: string): string => `[ "$1 $2 $4" = 'branch -m ${name.replaceAll("'", "'\\''")}' ]`;

/** Puts a `git` before the real one until the case's end, which first runs `body` in the shell where `when` holds for its arguments, with the real git and no hook of the repository. Where `body` fails, that git exits 1 and does nothing. */
function beforeGit(root: string, when: string, body: string): void {
  const bin = join(root, "..", "git-first-bin");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(join(bin, "git"), `PATH='${path}'\nif ${when}; then ( export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null; ${body} ) || exit 1; fi\nexec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => (process.env.PATH = path));
}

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
    /** The commits the log of a branch names, the newest first. */
    log: (name: string): string[] => git(repo, "log", "--walk-reflogs", "--format=%H", name).trim().split("\n"),
    /** Makes a commit on the branch and takes it off again, so the branch's log alone holds it, and gives it. */
    droppedCommit: (): string => {
      const dropped = commitFile(worktree, "dropped.txt");
      git(worktree, "reset", "--quiet", "--hard", commit);
      return dropped;
    },
    /** Runs `body` in the shell before each `git branch -m` to the name given, as `beforeGit` does. */
    beforeMoveTo: (name: string, body: string): void => beforeGit(root, movesTo(name), body),
    /** Runs `body` before each git for whose arguments `when`, a test of the shell, holds. */
    beforeGit: (when: string, body: string): void => beforeGit(root, when, body),
    /** Holds the lock of a file of a worktree's git folder until the case's end. */
    locks: (folder: string, file: string): void => writeFileSync(`${git(folder, "rev-parse", "--path-format=absolute", "--git-path", file).trim()}.lock`, ""),
  };
}

/** For `beforeGit`: fails the first read of the refs after the rename. */
const unreadOnce = (repo: string): string => `ran='${join(repo, ".git", "ran")}'; if ${movesTo(NEW)}; then : > "$ran"; elif [ "$1" = for-each-ref ] && [ -e "$ran" ]; then rm "$ran"; exit 1; fi`;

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

  it("puts the branch back under its old name where another process holds the lock of its worktree's HEAD, with its log, and refuses with git's words (A3)", async () => {
    const { commit, refused, stands, worktree, locks, log, droppedCommit } = await renaming();
    const dropped = droppedCommit();
    const logged = log(OLD);
    expect(logged).toContain(dropped);
    locks(worktree, "HEAD");
    const said = await refused();
    expect(said).toContain("HEAD.lock");
    expect(said).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(stands()).toEqual(whole(OLD, commit));
    expect(log(OLD).slice(-logged.length)).toEqual(logged);
  });

  it.each([
    ["the old name is a folder of the new one's", "owlery/a", "owlery/a/b"],
    ["the new name is a folder of the old one's", "owlery/a/b", "owlery/a"],
  ])("puts the branch back with its log where %s", async (_, old, next) => {
    const { repo, commit, stands, worktree, locks, log } = await renaming();
    await renameBranch(repo, OLD, old);
    const logged = log(old);
    locks(worktree, "HEAD");
    const said = await renameBranch(repo, old, next).then(String, (error: Error) => error.message);
    expect(said).toContain(`Owlery put the branch back under its name ${old}.`);
    expect(stands()).toEqual(whole(old, commit));
    expect(log(old).slice(-logged.length)).toEqual(logged);
  });

  it("puts the branch back where the config is locked too, which has git's own rename exit with an error once it moved the branch", async () => {
    const { repo, commit, refused, stands, worktree, locks } = await renaming();
    locks(worktree, "HEAD");
    git(repo, "config", `branch.${NEW}.merge`, "refs/heads/elsewhere");
    locks(repo, "config");
    // A lock that stands through all of it keeps every section where it was.
    expect(await refused()).toMatch(new RegExp(`Owlery put the branch back under its name ${OLD}\\.$`, "u"));
    expect(git(repo, "config", "--get", `branch.${NEW}.merge`).trim()).toBe("refs/heads/elsewhere");
    expect(stands()).toEqual(whole(OLD, commit));
  });

  it("keeps the settings the config holds for each of the two names apart where it puts the branch back", async () => {
    const { repo, refused, worktree, locks } = await renaming();
    git(repo, "config", `branch.${OLD}.description`, "the branch's");
    // What the removal of a branch beside a held lock leaves of one that bore the new name.
    git(repo, "config", `branch.${NEW}.merge`, "refs/heads/elsewhere");
    locks(worktree, "HEAD");
    expect(await refused()).toMatch(new RegExp(`Owlery put the branch back under its name ${OLD}\\.$`, "u"));
    expect(git(repo, "config", "--get-regexp", "owlery").trim().split("\n").sort()).toEqual([`branch.${OLD}.description the branch's`, `branch.${NEW}.merge refs/heads/elsewhere`]);
  });

  it("does not take a branch of the old name that another process made before the putting back for the branch, and names the branch's commit", async () => {
    const { repo, commit, refused, stands, worktree, locks, beforeMoveTo } = await renaming();
    const main = commitOf(repo, "refs/heads/main");
    // The other branch holds the commit the rename read, so only the new name that is left tells the two apart.
    const ahead = git(repo, "commit-tree", "-p", commit, "-m", "ahead", `${main}^{tree}`).trim();
    locks(worktree, "HEAD");
    beforeMoveTo(OLD, `git update-ref refs/heads/${OLD} ${ahead}`);
    const said = await refused();
    expect(said).toContain(`Owlery could not put the branch back under its name ${OLD}: `);
    expect(said).toContain(`The branch's commit is ${commit}.`);
    expect(stands().branches).toEqual({ [OLD]: ahead, [NEW]: commit });
  });

  it.each([
    ["moved the new name", `git update-ref refs/heads/${NEW} main`],
    ["made the old name and took the new one away", `git update-ref refs/heads/${OLD} main; git update-ref -d refs/heads/${NEW}`],
  ])("says where the old name stands, and names the branch's commit, where another process %s before the putting back", async (_, act) => {
    const { repo, commit, refused, stands, worktree, locks, beforeMoveTo } = await renaming();
    const main = commitOf(repo, "refs/heads/main");
    locks(worktree, "HEAD");
    beforeMoveTo(OLD, act);
    const said = await refused();
    expect(said).toContain(` The branch ${OLD} stands at the commit ${main}, which does not hold the branch's commit ${commit}.`);
    expect(said).not.toContain("Owlery put the branch back");
    expect(stands().branches).toEqual({ [OLD]: main });
  });

  it.each([
    ["at the setting aside alone", movesTo(OLD), `branch.${OLD}`, `branch.${OLD} beside its own`],
    ["at the way back alone", "false", `owlery-kept.${NEW}`, `owlery-kept.${NEW}`],
  ])("says where the config then holds the new name's settings where another process holds its lock %s", async (_, frees, section, named) => {
    const { repo, commit, refused, stands, worktree, locks, beforeGit } = await renaming();
    git(repo, "config", `branch.${OLD}.description`, "the branch's");
    git(repo, "config", `branch.${NEW}.description`, "the other's");
    locks(worktree, "HEAD");
    const lock = join(repo, ".git", "config.lock");
    const taken = section === `branch.${OLD}` ? `branch.${NEW}` : section;
    beforeGit("true", `if [ "$3 $4" = '--rename-section ${taken}' ]; then : > '${lock}'; elif ${frees}; then rm -f '${lock}'; fi`);
    const said = await refused();
    expect(said).toContain(`Owlery put the branch back under its name ${OLD}. The settings the repository's config held for the branch ${NEW} now stand under ${named}.`);
    expect(git(repo, "config", "--get", `${section}.description`).trim()).toBe("the other's");
    expect(stands()).toEqual(whole(OLD, commit));
  });

  it("says where the settings stand beside the refusal too, where the lock on the config came at the way back and the old name could not be put back", async () => {
    const { repo, refused, worktree, locks, beforeGit } = await renaming();
    git(repo, "config", `branch.${NEW}.description`, "the other's");
    locks(worktree, "HEAD");
    beforeGit("true", `if [ "$3 $4" = '--rename-section owlery-kept.${NEW}' ]; then : > '${join(repo, ".git", "config.lock")}'; elif ${movesTo(OLD)}; then git update-ref refs/heads/${OLD} main; fi`);
    const said = await refused();
    expect(said).toContain(`Owlery could not put the branch back under its name ${OLD}: `);
    expect(said).toContain(` The settings the repository's config held for the branch ${NEW} now stand under owlery-kept.${NEW}. The branch's commit is `);
  });

  it("leaves no worktree on a name that is gone where another process switched one to the new name and holds the lock of its HEAD: the new name is made again, and the answer says that the putting back is not whole", async () => {
    const { repo, root, commit, refused, stands, worktree, locks, beforeMoveTo } = await renaming();
    const theirs = join(root, "theirs");
    git(repo, "worktree", "add", "--quiet", "--detach", theirs, commit);
    locks(worktree, "HEAD");
    const lock = `${git(theirs, "rev-parse", "--path-format=absolute", "--git-path", "HEAD").trim()}.lock`;
    beforeMoveTo(OLD, `git -C '${theirs}' switch --quiet ${NEW}; : > '${lock}'`);
    const said = await refused();
    expect(said).toContain(`Owlery could not put the branch back under its name ${OLD}: `);
    expect(stands()).toEqual({ ...whole(OLD, commit), branches: { [OLD]: commit, [NEW]: commit } });
    expect([worktrees(repo)[theirs], git(theirs, "status", "--porcelain")]).toEqual([`refs/heads/${NEW}`, ""]);
  });

  it("leaves a worktree on another branch of the new name that was made once the putting back had taken that name away", async () => {
    const { repo, root, commit, refused, stands, worktree, locks, beforeGit } = await renaming();
    const theirs = join(root, "theirs");
    git(repo, "worktree", "add", "--quiet", "--detach", theirs, "main");
    locks(worktree, "HEAD");
    const moved = join(repo, ".git", "moved-back");
    beforeGit("true", `if ${movesTo(OLD)}; then : > '${moved}'; elif [ "$1" = for-each-ref ] && [ -e '${moved}' ]; then git -C '${theirs}' switch --quiet -c ${NEW} 2>/dev/null || :; fi`);
    expect(await refused()).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(stands()).toEqual({ ...whole(OLD, commit), branches: { [OLD]: commit, [NEW]: commitOf(repo, "refs/heads/main") } });
    expect(worktrees(repo)[theirs]).toBe(`refs/heads/${NEW}`);
  });

  it("takes the new name for the rename's own by the commit where the repository keeps no log of the branch", async () => {
    const { repo, commit, refused, stands, worktree, locks } = await renaming();
    git(repo, "config", "core.logAllRefUpdates", "false");
    rmSync(join(repo, ".git", "logs", "refs", "heads", OLD));
    locks(worktree, "HEAD");
    expect(await refused()).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(stands()).toEqual(whole(OLD, commit));
  });

  it("answers a rename git ended well as done where what stands after it cannot be read", async () => {
    const { repo, commit, rename, stands, beforeGit } = await renaming();
    beforeGit("true", unreadOnce(repo));
    expect(await rename()).toBeNull();
    expect(stands()).toEqual(whole(NEW, commit));
  });

  it("names the branch's commit where git ended with an error and what stands after it cannot be read", async () => {
    const { repo, commit, refused, locks, beforeGit } = await renaming();
    locks(repo, "config");
    beforeGit("true", unreadOnce(repo));
    const said = await refused();
    expect(said).toContain("could not lock config file");
    expect(said).toContain("Owlery could not read what stands after it: ");
    expect(said).toContain(` The branch ${OLD} stood at the commit ${commit}.`);
  });

  it("shows git's words alone for a branch that does not stand", async () => {
    const { repo } = await renaming();
    await expect(renameBranch(repo, "owlery/none", NEW)).rejects.toThrow(/^fatal: no branch named 'owlery\/none'$/u);
  });

  it("puts the old name back at a commit made on the new one, in a worktree git had moved, before the putting back", async () => {
    const { repo, root, commit, refused, stands, locks, worktree, beforeMoveTo } = await renaming();
    const other = join(root, "other");
    git(repo, "worktree", "add", "--quiet", "--force", other, OLD);
    locks(other, "HEAD");
    beforeMoveTo(OLD, `git -C '${worktree}' commit --quiet --allow-empty -m late`);
    expect(await refused()).toContain(`Owlery put the branch back under its name ${OLD}.`);
    expect(git(repo, "log", "-1", "--format=%s %P", OLD).trim()).toBe(`late ${commit}`);
    expect(stands()).toEqual(whole(OLD, commitOf(repo, `refs/heads/${OLD}`)));
  });

  it("says that the name is not put back where a worktree cannot be pointed at it, and leaves that worktree on a branch", async () => {
    const { repo, root, commit, refused, stands, locks, worktree, beforeMoveTo } = await renaming();
    const other = join(root, "other");
    git(repo, "worktree", "add", "--quiet", "--force", other, OLD);
    locks(other, "HEAD");
    const lock = `${git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "HEAD").trim()}.lock`;
    beforeMoveTo(OLD, `: > '${lock}'`);
    const said = await refused();
    expect(said).toContain(`Owlery could not put the branch back under its name ${OLD}: `);
    expect(said).not.toContain("Owlery put the branch back");
    expect(stands()).toEqual({ branches: { [OLD]: commit, [NEW]: commit }, on: `refs/heads/${NEW}`, status: "" });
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

  it("puts a commit made on the branch while git renamed back on it, where git's own way back left the branch at the commit before, with no hook run", async () => {
    const { repo, worktree, commit, refused, stands } = await renaming();
    // The first call of the hook comes after git read the branch's commit and before it locks the branch, so the commit made there has git refuse and write back the one it read.
    const once = join(repo, ".git", "once");
    // It refuses to move the branch on from the commit read, but in the commit it makes itself.
    const own = `cd '${worktree}' && unset GIT_DIR && MEANWHILE=1 git commit --quiet --allow-empty -m meanwhile`;
    standIn(join(repo, ".git", "hooks", "reference-transaction"), `refs=$(cat)\n[ -z "$MEANWHILE" ] || exit 0\nif mkdir '${once}' 2>/dev/null; then ${own}; exit 0; fi\ncase "$refs" in "${commit} 0000"*) exit 0 ;; "${commit} "*" refs/heads/${OLD}") exit 1 ;; esac\nexit 0`);
    expect(await refused()).toContain(`expected ${commit}`);
    const { branches, on } = stands();
    expect(git(repo, "log", "-1", "--format=%s %P", OLD).trim()).toBe(`meanwhile ${commit}`);
    expect([Object.keys(branches), on]).toEqual([[OLD], `refs/heads/${OLD}`]);
  });

  it("answers that the branch bears its new name where its commit was amended after the rename read it, and names the commit read (config locked)", async () => {
    const { repo, worktree, commit, rename, stands, locks, beforeMoveTo } = await renaming();
    locks(repo, "config");
    beforeMoveTo(NEW, `git -C '${worktree}' commit --quiet --amend -m amended`);
    const said = await rename();
    const tip = commitOf(repo, `refs/heads/${NEW}`);
    expect(git(repo, "log", "-1", "--format=%s", NEW).trim()).toBe("amended");
    expect(stands()).toEqual(whole(NEW, tip));
    expect(said).toContain(`The branch is now ${NEW}, but git did not say`);
    expect(said).toContain(` When git ended, the branch stood at the commit ${tip}, which does not hold ${commit}, the commit read before the rename.`);
  });

  it("shows git's words alone where git refused the rename and the branch holds a commit made just before it", async () => {
    const { repo, worktree, refused, stands, beforeMoveTo } = await renaming();
    standIn(join(repo, ".git", "hooks", "reference-transaction"), 'cat > /dev/null\necho "kept by the hook" >&2\nexit 1');
    beforeMoveTo(NEW, `git -C '${worktree}' commit --quiet --allow-empty -m between`);
    const said = await refused();
    expect(git(repo, "log", "-1", "--format=%s", OLD).trim()).toBe("between");
    expect(said).toContain("kept by the hook");
    expect(said).not.toContain(`The branch ${OLD} stands`);
    expect(stands()).toEqual(whole(OLD, commitOf(repo, `refs/heads/${OLD}`)));
  });

  it("names a commit amended while git renamed, which git's own way back left off the branch", async () => {
    const { repo, worktree, commit, refused, stands } = await renaming();
    const once = join(repo, ".git", "once");
    standIn(join(repo, ".git", "hooks", "reference-transaction"), `cat > /dev/null\nmkdir '${once}' 2>/dev/null || exit 0\ncd '${worktree}' && unset GIT_DIR && git commit --quiet --amend -m amended\nexit 0`);
    const said = await refused();
    const amended = git(worktree, "log", "--walk-reflogs", "--grep-reflog=amend", "--format=%H", "HEAD").trim();
    expect(amended).not.toBe(commit);
    expect(said).toContain(` The branch ${OLD} stands at the commit ${commit}, and the commit ${amended}, made in ${worktree} meanwhile, is not on it.`);
    expect(stands().branches).toEqual({ [OLD]: commit });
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
    const { ended } = hangingHook(cleanups, from.repo, when, body);
    const answer = await from.rename(SHORT_LIMIT_MS).then(
      (said) => ({ said: String(said), refused: false }),
      (error: Error) => ({ said: error.message, refused: true }),
    );
    expect(await ended()).toBe(1);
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
    from.beforeMoveTo(NEW, `git -C '${from.worktree}' commit --quiet --allow-empty -m between`);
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

  it("leaves a branch of the new name that another worktree made from the branch's commit while neither name stood", async () => {
    const from = await renaming();
    const theirs = join(from.root, "theirs");
    git(from.repo, "worktree", "add", "--quiet", "--detach", theirs, from.commit);
    const gone = at("committed", `refs/heads/${OLD}`);
    const { said, refused } = await held(from, gone, `if ${gone}; then (cd '${theirs}' && unset GIT_DIR && export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null && git switch --quiet -c ${NEW} && git commit --quiet --allow-empty -m theirs); fi`);
    const tip = commitOf(from.repo, `refs/heads/${NEW}`);
    expect(git(from.repo, "log", "-1", "--format=%s %P", NEW).trim()).toBe(`theirs ${from.commit}`);
    expect({ said, refused }).toEqual({ said: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.`, refused: true });
    expect(from.stands()).toEqual({ ...whole(OLD, from.commit), branches: { [OLD]: from.commit, [NEW]: tip } });
    expect([worktrees(from.repo)[theirs], git(theirs, "status", "--porcelain")]).toEqual([`refs/heads/${NEW}`, ""]);
  });

  it.each(["files", "reftable"])("knows the rename's own new name by git's line in its log, not by the commit, over the ref format %s, with names that hold characters git escapes and a log encoding of the repository's", async (format) => {
    const before = process.env.GIT_DEFAULT_REF_FORMAT;
    cleanups.push(() => (before === undefined ? delete process.env.GIT_DEFAULT_REF_FORMAT : (process.env.GIT_DEFAULT_REF_FORMAT = before)));
    process.env.GIT_DEFAULT_REF_FORMAT = format;
    const { repo, worktree, commit, stands, beforeMoveTo } = await renaming();
    expect(git(repo, "rev-parse", "--show-ref-format").trim()).toBe(format);
    const [old, next] = [`owlery/"50%"&'s-ü`, `owlery/"60%"&'s-é`];
    await renameBranch(repo, OLD, old);
    git(repo, "config", "i18n.logOutputEncoding", "ISO-8859-1");
    const { ended } = hangingHook(cleanups, repo, at("preparing", "HEAD"));
    // The amended commit does not hold the one the rename read, so the log alone tells.
    beforeMoveTo(next, `git -C '${worktree}' commit --quiet --amend -m amended`);
    const said = await renameBranch(repo, old, next, SHORT_LIMIT_MS).then(String, (error: Error) => error.message);
    expect(await ended()).toBe(1);
    const amended = commitOf(repo, `refs/heads/${old}`);
    expect(said).toBe(`${NOT_ENDED}. Owlery put the branch back under its name ${old}. When git ended, the branch stood at the commit ${amended}, which does not hold ${commit}, the commit read before the rename.`);
    expect(stands()).toEqual(whole(old, amended));
  });

  it("does not take another branch of the new name, which the worktree was switched to meanwhile, for the branch: it makes the old name at the branch's commit, and says where the worktree stands", async () => {
    const from = await renaming();
    const main = commitOf(from.repo, "refs/heads/main");
    const gone = at("committed", `refs/heads/${OLD}`);
    const { said, refused } = await held(from, gone, `if ${gone}; then (cd '${from.worktree}' && unset GIT_DIR && git -c core.hooksPath=/dev/null switch --quiet --discard-changes -c ${NEW} main); fi`);
    expect({ said, refused }).toEqual({ said: `${NOT_ENDED}. Owlery made the branch ${OLD} again at the commit ${from.commit}, but the worktree ${from.worktree} stands on the branch ${NEW}, at the commit ${main}.`, refused: true });
    expect(from.stands()).toEqual({ branches: { [OLD]: from.commit, [NEW]: main }, on: `refs/heads/${NEW}`, status: "" });
  });

  it.each(["preparing", "prepared"] as const)("puts the branch back where the hook hung in the %s phase of the move of the worktree's HEAD, with the new name made, and with its log (A3)", async (phase) => {
    const from = await renaming();
    from.droppedCommit();
    const logged = from.log(OLD);
    expect(await held(from, at(phase, "HEAD"))).toEqual({ said: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.`, refused: true });
    expect(from.stands()).toEqual(whole(OLD, from.commit));
    expect(from.log(OLD).slice(-logged.length)).toEqual(logged);
  });

  it("makes the old name at the branch's commit where the putting back does not end either, and was ended with neither name standing", async () => {
    const from = await renaming();
    // The second git hangs once it has taken the new name away, as one ended in the middle of its own rename leaves it.
    const pid = join(from.repo, ".git", "hung-back.txt");
    from.beforeMoveTo(OLD, `git update-ref -d refs/heads/${NEW}; echo "$(sh -c 'echo $PPID')" > '${pid}'; exec sleep 120`);
    cleanups.push(() => {
      const hung = existsSync(pid) ? Number(readFileSync(pid, "utf8")) : 0;
      if (hung > 0 && runs(hung)) process.kill(hung, "SIGKILL");
    });
    expect(await held(from, at("preparing", "HEAD"))).toEqual({ said: `${NOT_ENDED}. Owlery put the branch back under its name ${OLD}.`, refused: true });
    expect(from.stands()).toEqual(whole(OLD, from.commit));
    expect(await until(() => (runs(Number(readFileSync(pid, "utf8"))) ? undefined : "ended"), "the end of the git that hung")).toBe("ended");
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

describe("a rename the daemon's close ends", () => {
  it("is answered as at the limit: the old name is put back and nothing of it is left, and where it cannot be put back the refusal names the branch's commit (E2, E3)", async () => {
    for (const back of [true, false]) {
      const { repo, commit, stands, beforeGit } = await renaming();
      const { hung, ended } = hangingHook(cleanups, repo, at("committed", `refs/heads/${OLD}`));
      if (!back) beforeGit('[ "$1" = update-ref ]', "echo 'kept by the case' >&2; exit 1");
      const ending = new AbortController();
      const refused = renameBranch(repo, OLD, NEW, undefined, ending.signal).then(String, (error: Error) => error.message);
      await until(() => (hung().length === 1 ? true : undefined), "the hook that hangs");
      ending.abort();
      const words = "git branch was ended as Owlery's daemon closed. ";
      expect(await refused).toBe(back ? `${words}Owlery put the branch back under its name ${OLD}.` : `${words}Owlery could not put the branch back under its name ${OLD}: kept by the case. The branch's commit is ${commit}.`);
      expect(back ? stands() : stands().branches).toEqual(back ? whole(OLD, commit) : {});
      expect(await ended()).toBe(1);
    }
  });

  it("does not begin where the signal fired before its turn, and changes nothing (E5)", async () => {
    const { repo, commit, stands } = await renaming();
    await expect(renameBranch(repo, OLD, NEW, undefined, AbortSignal.abort())).rejects.toThrow(/^git branch was ended as Owlery's daemon closed$/u);
    expect(stands()).toEqual(whole(OLD, commit));
  });
});
