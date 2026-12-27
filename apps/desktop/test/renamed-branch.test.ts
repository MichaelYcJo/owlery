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
import { type Became, branchBecame, branchGoneSays, namesBefore, pushedWhile } from "../src/daemon/renamed-branch";
import { codeParts } from "../src/renderer/view/inspection";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";
const became = (...names: string[]): Became => ({ stands: false, names, known: true });
/** The names where no commit of the branch is known to tell its own from another's. */
const unknown = (...names: string[]): Became => ({ stands: false, names, known: false });

/** A repository with a worktree on the branch `OLD`, and the look for that branch with the work item made before each of its lines, or at the time given, and no head of it read by a daemon. */
function standing() {
  const { repo, root } = repository();
  const worktree = join(root, "first-name");
  git(repo, "worktree", "add", "--quiet", "-b", OLD, worktree);
  return { repo, worktree, look: (createdAt = 0, over: Partial<Parameters<typeof branchBecame>[0]> = {}) => branchBecame({ repo, worktree, branch: OLD, createdAt, read: null, ...over }) };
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
    for (const of of [inside, outside, elsewhere, detached]) expect(await of.look()).toEqual(became(NEW));
    // With the folder went the log of its `HEAD`, so the head a daemon read before tells the branch, and nothing does where none did.
    expect([await gone.look(0, { read: { commit: git(gone.repo, "rev-parse", NEW).trim(), at: 0 } }), await gone.look()]).toEqual([became(NEW), unknown(NEW)]);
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

  it("is not another branch that bore the name before, whether that one was renamed before the work item's took the name or this one was put aside for newer work, by the last commit known of the work item's (S6)", async () => {
    /** The branch of the name renamed to `aside`, and a new one of the name made in the worktree, all in one second of git's logs, with a commit or none. */
    const reused = (commits: boolean) => {
      const of = standing();
      const env = { ...process.env, GIT_COMMITTER_DATE: `${String(Math.floor(Date.now() / 1000))} +0000` };
      const typed = (folder: string, ...args: string[]) => void execFileSync("git", args, { cwd: folder, env, stdio: "pipe" });
      typed(of.worktree, "checkout", "--quiet", "--detach");
      typed(of.repo, "branch", "-m", OLD, "aside");
      const first = git(of.repo, "rev-parse", "aside").trim();
      typed(of.worktree, "checkout", "--quiet", "-b", OLD);
      if (commits) git(of.worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
      return { ...of, first, leave: () => (git(of.worktree, "switch", "--quiet", "-c", "better"), void git(of.repo, "branch", "--quiet", "-D", OLD)) };
    };
    const made = reused(true);
    const tip = git(made.worktree, "rev-parse", "HEAD").trim();
    made.leave();
    // A head the daemon read before that line of the `HEAD`'s log is not the last one known.
    expect([await made.look(), await made.look(0, { read: { commit: made.first, at: 0 } })]).toEqual([became(), became()]);
    // With the folder gone, what the daemon read last tells.
    const gone = { worktree: join(made.repo, "..", "none") };
    expect([await made.look(0, { ...gone, read: { commit: tip, at: 0 } }), await made.look(0, { ...gone, read: { commit: made.first, at: 0 } }), await made.look(0, gone)]).toEqual([became(), became("aside"), unknown("aside")]);
    // A head read after the worktree left the branch is later than its line.
    const later = reused(false);
    git(later.worktree, "checkout", "--quiet", "--detach");
    const elsewhere = git(later.repo, "commit-tree", "main^{tree}", "-p", OLD, "-m", "from elsewhere").trim();
    git(later.repo, "branch", "--quiet", "-D", OLD);
    expect([await later.look(0, { read: { commit: elsewhere, at: Date.now() + 5000 } }), await later.look()]).toEqual([became(), became("aside")]);
  });

  it("is not another branch that bore the name where the worktree stood on the work item's after that rename, though neither holds a commit of its own (S6)", async () => {
    const of = standing();
    const typed = (folder: string, at: number, ...args: string[]) => execFileSync("git", args, { cwd: folder, env: { ...process.env, GIT_COMMITTER_DATE: `${String(at)} +0000` }, stdio: "pipe" });
    const now = Math.floor(Date.now() / 1000);
    typed(of.worktree, now, "checkout", "--quiet", "--detach");
    typed(of.repo, now, "branch", "-m", OLD, "aside");
    typed(of.worktree, now + 5, "checkout", "--quiet", "-b", OLD);
    typed(of.worktree, now + 6, "switch", "--quiet", "-c", "better");
    typed(of.repo, now + 7, "branch", "--quiet", "-D", OLD);
    expect(await of.look()).toEqual(became());
    // The same in the log of the worktree's own `HEAD`, whose order tells.
    const inside = standing();
    git(inside.worktree, "branch", "-m", "aside");
    git(inside.worktree, "checkout", "--quiet", "-b", OLD);
    git(inside.repo, "branch", "--quiet", "-D", "aside");
    git(inside.repo, "branch", "aside", "main");
    git(inside.worktree, "switch", "--quiet", "-c", "better");
    git(inside.repo, "branch", "--quiet", "-D", OLD);
    expect(await inside.look()).toEqual(became());
  });

  it("is the renamed branch though an amend, a reset or a rebase took the last commit read of it out of its history, or its log was cut", async () => {
    const amended = standing();
    git(amended.worktree, "commit", "--quiet", "--allow-empty", "-m", "first try");
    const read = { commit: git(amended.worktree, "rev-parse", "HEAD").trim(), at: Date.now() + 5000 };
    git(amended.worktree, "commit", "--quiet", "--amend", "--allow-empty", "-m", "second try");
    git(amended.worktree, "branch", "-m", NEW);
    expect(await amended.look(0, { read })).toEqual(became(NEW));
    const rebased = standing();
    git(rebased.worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
    const before = { commit: git(rebased.worktree, "rev-parse", "HEAD").trim(), at: Date.now() + 5000 };
    git(rebased.repo, "commit", "--quiet", "--allow-empty", "-m", "the base moved");
    git(rebased.worktree, "rebase", "--quiet", "--keep-empty", git(rebased.repo, "rev-parse", "HEAD").trim());
    git(rebased.worktree, "branch", "-m", NEW);
    expect([await rebased.look(), await rebased.look(0, { read: before })]).toEqual([became(NEW), became(NEW)]);
    // A rebase given up half way leaves commits in the `HEAD`'s log that the branch never held.
    const quit = standing();
    git(quit.worktree, "checkout", "--quiet", "--detach");
    git(quit.worktree, "checkout", "--quiet", OLD);
    git(quit.worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
    git(quit.repo, "commit", "--quiet", "--allow-empty", "-m", "the base moved");
    expect(() => git(quit.worktree, "rebase", "--quiet", "--keep-empty", "--exec", "false", git(quit.repo, "rev-parse", "HEAD").trim())).toThrow();
    git(quit.worktree, "rebase", "--quit");
    git(quit.repo, "branch", "-m", OLD, NEW);
    expect(await quit.look()).toEqual(became(NEW));
    const cut = standing();
    git(cut.worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
    const work = { commit: git(cut.worktree, "rev-parse", "HEAD").trim(), at: Date.now() + 5000 };
    git(cut.worktree, "commit", "--quiet", "--allow-empty", "-m", "more");
    git(cut.repo, "reflog", "expire", "--expire=now", "--all");
    git(cut.worktree, "branch", "-m", NEW);
    expect(await cut.look(0, { read: work })).toEqual(became(NEW));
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
    expect(await branchBecame({ repo, worktree: join(root, "unlogged"), branch: OLD, createdAt: 0, read: null })).toEqual(unknown());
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

describe("the names a branch bore before", () => {
  it("are those its own log leads back through, the latest first, without its own, a copy's, another branch's and those of before the work item", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    git(of.repo, "branch", "-c", NEW, "copy");
    git(of.worktree, "branch", "-m", "third");
    git(of.repo, "branch", "other");
    const named = async (bearers: Parameters<typeof namesBefore>[1]) => new Map([...await namesBefore(of.repo, bearers)].map(([branch, borne]) => [branch, borne.map(({ name }) => name)]));
    const asked = (createdAt: number) => named(["third", "copy", "other"].map((branch) => ({ branch, createdAt })));
    expect(await asked(0)).toEqual(new Map([["third", [NEW, OLD]], ["copy", []], ["other", []]]));
    expect((await asked(Date.now() + 5000)).get("third")).toEqual([]);
    git(of.worktree, "branch", "-m", OLD);
    expect(await named([{ branch: OLD, createdAt: 0 }])).toEqual(new Map([[OLD, ["third", NEW]]]));
    expect(await named([])).toEqual(new Map());
  });

  it("each come with the time the branch bore it, the first from where its log begins, and a push counts for a name only within that time", async () => {
    const { repo } = repository();
    const origin = join(repo, "..", "origin.git");
    git(repo, "init", "--quiet", "--bare", origin);
    git(repo, "remote", "add", "origin", origin);
    const typed = (at: number, ...args: string[]) => void execFileSync("git", args, { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: `${String(at)} +0000` }, stdio: "pipe" });
    const now = Math.floor(Date.now() / 1000) - 1000;
    typed(now, "branch", OLD);
    typed(now + 10, "branch", "-m", OLD, NEW);
    typed(now + 20, "branch", "-m", NEW, "third");
    const [second, first] = (await namesBefore(repo, [{ branch: "third", createdAt: 0 }])).get("third")!;
    expect([second, first]).toEqual([{ name: NEW, from: now + 10, until: now + 20 }, { name: OLD, from: now, until: now + 10 }]);
    // A name given up before the work item was made is none of its branch's, and one it had by then is, from before too.
    expect((await namesBefore(repo, [{ branch: "third", createdAt: (now + 15) * 1000 }])).get("third")).toEqual([second]);
    const ref = `refs/remotes/origin/${NEW}`;
    const commits = [now + 5, now + 15, now + 25].map((at) => {
      const commit = git(repo, "commit-tree", "main^{tree}", "-p", "main", "-m", `pushed at ${String(at)}`).trim();
      typed(at, "push", "--quiet", "--force", "origin", `${commit}:refs/heads/${NEW}`);
      return commit;
    });
    // A fetch that brought another person's commit within that time is no push of this clone.
    const theirs = git(repo, "commit-tree", "main^{tree}", "-p", "main", "-m", "theirs").trim();
    git(repo, "push", "--quiet", "origin", `${theirs}:refs/heads/theirs`);
    git(origin, "update-ref", `refs/heads/${NEW}`, theirs);
    typed(now + 17, "fetch", "--quiet", "origin", `+refs/heads/${NEW}:${ref}`);
    expect(git(repo, "rev-parse", ref).trim()).toBe(theirs);
    expect([await pushedWhile(repo, ref, second!), await pushedWhile(repo, ref, { ...second!, until: now + 12 }), await pushedWhile(repo, ref, { ...second!, until: now + 25 }), await pushedWhile(repo, "refs/remotes/origin/none", second!)]).toEqual([commits[1], null, commits[2], null]);
  });
});

describe("the sentence of a branch that is gone and was not followed", () => {
  it("says that git's log tells of no rename and gives the command that brings the work item back, or the name or the names the log leads to, why none was taken and what lets one through (S10, S11)", () => {
    expect(branchGoneSays(OLD, null)).toBe("The branch owlery/first-name is gone, and git's log tells of no rename of it to a branch that stands. If another branch holds the work, run `git branch -m 'owlery/first-name'` where that branch is checked out, in the work item's worktree or in another folder, and Owlery reads the work item again.");
    const waits = { why: "a rebase is under way in the worktree", once: "that has ended" };
    expect(branchGoneSays(OLD, { names: [NEW], ...waits })).toBe("The branch owlery/first-name is gone, and git's log tells of a branch owlery/first-name that was renamed to owlery/second-name. Owlery has not taken that name: a rebase is under way in the worktree. The work item can go on once that has ended. Owlery also reads it again once the branch that holds the work is named owlery/first-name again.");
    expect(branchGoneSays(OLD, { names: ["a", "b"], ...waits })).toContain("git's log leads from a branch of that name to a and b. Owlery has not taken any of these names: a rebase");
    expect(branchGoneSays(OLD, { names: ["a", "b", "c", "d"], ...waits })).toContain("git's log leads from a branch of that name to a, b, c and d. Owlery");
    expect(branchGoneSays(OLD, { names: [NEW], why: "it is another", once: null })).toBe("The branch owlery/first-name is gone, and git's log tells of a branch owlery/first-name that was renamed to owlery/second-name. Owlery has not taken that name: it is another. Owlery reads the work item again once the branch that holds the work is named owlery/first-name again.");
  });

  it("prints a command that gives the old name back as it stands, whatever a shell reads in the name, in the worktree and in another folder that has the branch checked out", () => {
    for (const old of [OLD, "it's/mine", 'say-"it"', "feat/a+b#12", "#12", "a;b&c|d", "$HOME/`id`/$(id)", "{a,b}(c)!d<e>", "가지/이름\u00a0둘"]) {
      const { repo, root } = repository();
      const worktree = join(root, "first-name");
      git(repo, "worktree", "add", "--quiet", "-b", "holds", worktree);
      const beside = join(root, "beside");
      git(repo, "worktree", "add", "--quiet", "--detach", beside);
      // The command as the window draws it, which is what a person selects.
      const command = codeParts(branchGoneSays(old, null)).filter(({ code }) => code).map(({ text }) => text).join("\n");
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
