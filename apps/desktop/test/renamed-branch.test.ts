// layer: process
// What became of a work item's branch that is gone, as git's own log tells of
// it (`src/daemon/renamed-branch.ts`): a rename made in the worktree or
// elsewhere, several in a row, names git takes and a pattern would not, and
// what is no rename of the branch. Each case runs git in one repository of its
// own, as a person types it, and starts no daemon. The sentence of a branch
// that is gone and was not followed stands here too, with its command run in
// a shell as the sentence prints it. What the daemon does with a name it was
// given stands in `daemon-branch-follow.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type Became, branchBecame, branchGoneSays } from "../src/daemon/renamed-branch";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";
const became = (...names: string[]): Became => ({ stands: false, names });

/** A repository with a worktree on the branch `OLD`, and the look for that branch with the work item made before each of its lines, or at the time given. */
function standing() {
  const { repo, root } = repository();
  const worktree = join(root, "first-name");
  git(repo, "worktree", "add", "--quiet", "-b", OLD, worktree);
  return { repo, worktree, look: (createdAt = 0, over: Partial<Parameters<typeof branchBecame>[0]> = {}) => branchBecame({ repo, worktree, branch: OLD, createdAt, ...over }) };
}

describe("what became of a branch that is gone", () => {
  it("is that it stands where a branch of the name stands, one a rename gave its old name back among them (#1937, S3)", async () => {
    const of = standing();
    expect(await of.look()).toEqual({ stands: true });
    git(of.worktree, "branch", "-m", NEW);
    git(of.worktree, "branch", "-m", OLD);
    expect(await of.look()).toEqual({ stands: true });
  });

  it("is the new name after a rename in the worktree, in the repository's own folder, while the worktree stands on another branch or on none, and once the worktree's folder is gone (S2)", async () => {
    const inside = standing();
    git(inside.worktree, "branch", "-m", NEW);
    const outside = standing();
    git(outside.repo, "branch", "-m", OLD, NEW);
    const elsewhere = standing();
    git(elsewhere.worktree, "checkout", "--quiet", "-b", "other");
    git(elsewhere.repo, "branch", "-m", OLD, NEW);
    const detached = standing();
    git(detached.worktree, "checkout", "--quiet", "--detach");
    git(detached.repo, "branch", "-m", OLD, NEW);
    const gone = standing();
    git(gone.repo, "worktree", "remove", gone.worktree);
    git(gone.repo, "branch", "-m", OLD, NEW);
    for (const of of [inside, outside, elsewhere, detached, gone]) expect(await of.look()).toEqual(became(NEW));
  });

  it("is the last name where the branch was renamed more than once, through a name it had before among them (S3)", async () => {
    const of = standing();
    for (const name of [NEW, "third"]) git(of.worktree, "branch", "-m", name);
    expect(await of.look()).toEqual(became("third"));
    for (const name of [OLD, "fourth"]) git(of.worktree, "branch", "-m", name);
    expect(await of.look()).toEqual(became("fourth"));
  });

  it("is a name with a slash, a plus, a number sign, a dot of a pattern or letters past ASCII whole, and one that differs from the old in letter case alone", async () => {
    for (const name of ["feat/a+b#12", "a.b", "가지/이름", "Owlery/First-name"]) {
      const of = standing();
      // Git on a disk that ignores letter case takes the last of these with `-M` alone.
      git(of.worktree, "branch", "-M", name);
      expect(await of.look()).toEqual(became(name));
    }
  });

  it("is no name for a branch made beside it, a copy of it, a branch deleted, and a line older than the work item (S6)", async () => {
    const switched = standing();
    git(switched.worktree, "switch", "--quiet", "-c", "beside");
    git(switched.repo, "branch", "-c", OLD, "copy");
    git(switched.repo, "branch", "--quiet", "-D", OLD);
    expect(await switched.look()).toEqual(became());
    const older = standing();
    git(older.worktree, "branch", "-m", NEW);
    // A line of the second the work item was made in is not older than it.
    const at = Number(git(older.repo, "log", "--walk-reflogs", "-1", "--date=unix", "--format=%gd", NEW, "--").replace(/^.*@\{(\d+)\}\s*$/su, "$1")) * 1000;
    expect([await older.look(at + 999), await older.look(at + 1000)]).toEqual([became(NEW), became()]);
  });

  it("is the renamed branch alone where a copy was made of it after the rename, though the copy's log holds the rename's line too (S6)", async () => {
    const of = standing();
    git(of.repo, "branch", "-m", OLD, NEW);
    git(of.repo, "branch", "-c", NEW, "copy");
    expect(await of.look()).toEqual(became(NEW));
    // The copy's log ends at the name its source had then, which another branch bears by now.
    git(of.repo, "branch", "-m", NEW, "third");
    git(of.repo, "branch", NEW);
    expect(await of.look()).toEqual(became("third"));
  });

  it("is each branch where the logs name more than one the gone one became, for the caller to take the one the worktree stands on (S6)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    git(of.worktree, "checkout", "--quiet", "--detach");
    git(of.repo, "branch", OLD);
    git(of.repo, "branch", "-m", OLD, "third");
    const found = await of.look();
    expect("names" in found ? [...found.names].sort() : found).toEqual([NEW, "third"]);
  });

  it("is no name where the branch the rename gave is gone too, and where git keeps no log", async () => {
    const deleted = standing();
    git(deleted.worktree, "branch", "-m", NEW);
    git(deleted.worktree, "switch", "--quiet", "-c", "beside");
    git(deleted.repo, "branch", "--quiet", "-D", NEW);
    expect(await deleted.look()).toEqual(became());
    const { repo, root } = repository();
    git(repo, "config", "core.logAllRefUpdates", "false");
    git(repo, "worktree", "add", "--quiet", "-b", OLD, join(root, "unlogged"));
    git(repo, "branch", "-m", OLD, NEW);
    expect(await branchBecame({ repo, worktree: join(root, "unlogged"), branch: OLD, createdAt: 0 })).toEqual(became());
  });

  it("is the name the worktree's own log gives where the branch's log is gone, as where the person deleted the branch and made it again", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    git(of.worktree, "checkout", "--quiet", "--detach");
    git(of.repo, "branch", "--quiet", "-D", NEW);
    git(of.worktree, "checkout", "--quiet", "-b", NEW);
    expect(await of.look()).toEqual(became(NEW));
  });

  it("is the same under a person's configuration that checks signatures and writes the answer's encoding, times and colours another way (S13)", async () => {
    const of = standing();
    for (const [key, value] of [["log.showSignature", "true"], ["log.date", "iso"], ["i18n.logOutputEncoding", "ISO-2022-KR"], ["color.ui", "always"]] as const) git(of.repo, "config", key, value);
    const checked = join(of.repo, "..", "checked");
    git(of.repo, "config", "gpg.program", standIn(join(of.repo, "..", "gpg"), `touch '${checked}'\nexit 1`));
    git(of.worktree, "commit", "--quiet", "--allow-empty", "-m", "signed");
    // A commit that carries a signature, which git checks with the program above: the signature is written by hand, since the case makes no key.
    const plain = git(of.worktree, "cat-file", "commit", "HEAD");
    const input = plain.replace("\n\n", "\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n none\n -----END PGP SIGNATURE-----\n\n");
    const signed = execFileSync("git", ["hash-object", "-t", "commit", "-w", "--stdin"], { cwd: of.worktree, encoding: "utf8", input });
    git(of.worktree, "reset", "--quiet", "--hard", signed.trim());
    git(of.worktree, "branch", "-m", "가지/이름");
    expect([await of.look(), existsSync(checked)]).toEqual([became("가지/이름"), false]);
    git(of.worktree, "log", "-1");
    expect(existsSync(checked)).toBe(true);
  });

  it("throws git's words where git cannot read the repository", async () => {
    const of = standing();
    await expect(of.look(0, { repo: join(of.repo, "..", "none") })).rejects.toThrow();
  });
});

describe("the sentence of a branch that is gone and was not followed", () => {
  it("says that git's log tells of no rename and gives the command that brings the work item back, or the name or the names the log leads to, why none was taken and what lets one through (S10, S11)", () => {
    expect(branchGoneSays(OLD, null)).toBe("The branch owlery/first-name is gone, and git's log tells of no rename of it to a branch that stands. If another branch holds the work, run `git branch -m 'owlery/first-name'` where that branch is checked out, in the work item's worktree or in another folder, and Owlery reads the work item again.");
    const waits = { why: "a rebase is under way in the worktree", once: "that has ended" };
    expect(branchGoneSays(OLD, { names: [NEW], ...waits })).toBe("The branch owlery/first-name is gone, and git's log says that it was renamed to owlery/second-name. Owlery has not taken that name: a rebase is under way in the worktree. The work item can go on once that has ended. Owlery also reads it again once the branch that holds the work is named owlery/first-name again.");
    expect(branchGoneSays(OLD, { names: ["a", "b"], ...waits })).toContain("git's log leads from it to a and b. Owlery has not taken any of these names: a rebase");
    expect(branchGoneSays(OLD, { names: ["a", "b", "c", "d"], ...waits })).toContain("git's log leads from it to a, b, c and d. Owlery");
  });

  it("prints a command that gives the old name back as it stands, whatever a shell reads in the name, in the worktree and in another folder that has the branch checked out", () => {
    for (const old of [OLD, "it's/mine", 'say-"it"', "feat/a+b#12", "#12", "a;b&c|d", "$HOME/`id`/$(id)", "{a,b}(c)!d<e>", "가지/이름\u00a0둘"]) {
      const { repo, root } = repository();
      const worktree = join(root, "first-name");
      git(repo, "worktree", "add", "--quiet", "-b", "holds", worktree);
      const beside = join(root, "beside");
      git(repo, "worktree", "add", "--quiet", "--detach", beside);
      const command = /run `(.+)` where/u.exec(branchGoneSays(old, null))?.[1] ?? "";
      for (const [shell, folder] of [["/bin/sh", worktree], ["/bin/zsh", beside]] as const) {
        execFileSync(shell, ["-c", command], { cwd: folder, stdio: "pipe" });
        expect([git(folder, "symbolic-ref", "--short", "HEAD"), git(repo, "for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads")]).toEqual([`${old}\n`, expect.stringContaining(`${old}\n`)]);
        // The branch that holds the work is checked out in the other folder alone, and the work item's worktree stands on none.
        git(worktree, "checkout", "--quiet", "--detach");
        git(repo, "branch", "-m", old, "holds");
        git(beside, "checkout", "--quiet", "holds");
      }
    }
  });
});
