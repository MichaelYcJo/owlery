// layer: process
// The making of a work item's worktree (`src/daemon/worktrees.ts`): the
// folder of a creation, the base it starts at, a branch the person picked,
// and the naming and the making of the work item's branch. A
// case that runs git runs it in a temporary repository or clone. The slug a
// title gives and the folder the worktrees stand under, which start no
// process, are `worktrees-folder.test.ts`'s.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { branchHead } from "../src/daemon/branch-since-base";
import { branchName, createWorktree, headStands, makeBranch, planBranchMaking, planBranchRename, planWorktree } from "../src/daemon/worktrees";
import { generateName } from "../src/shared/names";
import { at, gitThat, hangingHook, NOT_ENDED, REMOVES_A_BRANCH, SHORT_LIMIT_MS } from "./hanging-hook";
import { heldConfigLock } from "./held-config-lock";
import { branchedWorktree, commitFile, git, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { cleanups, clone, commitOf, repository, upstreamOf, worktrees } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The repository's local branches by name, in git's order. */
function localBranches(repo: string): string[] {
  return git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n").filter((name) => name !== "");
}

/** The folder of each worktree of the repository whose `HEAD` is detached, in git's order. */
function detachedFolders(repo: string): string[] {
  return git(repo, "worktree", "list", "--porcelain").split("\n\n").flatMap((block) => (block.split("\n").includes("detached") ? [block.split("\n")[0]!.slice("worktree ".length)] : []));
}

describe("createWorktree", () => {
  it("checks out a worktree in <root>/<repo name>/<slug> detached at the default base, and the repository gains no branch", async () => {
    const { repo, root } = repository();
    const before = localBranches(repo);
    const made = await createWorktree({ folder: repo, title: "Fix the login bug", root });
    const head = commitOf(repo, "HEAD");
    expect(made).toEqual({ repo, branch: null, ownsBranch: false, worktree: join(root, "project", "fix-the-login-bug"), baseCommit: head, baseBranch: "main" });
    expect(localBranches(repo)).toEqual(before);
    expect(detachedFolders(repo)).toEqual([made.worktree]);
    expect(commitOf(made.worktree, "HEAD")).toBe(head);
    // The person's own checkout stays on its branch.
    expect(worktrees(repo)[repo]).toBe("refs/heads/main");
  });

  it("gives no base branch, and starts at the checkout's commit, where the checkout is on no branch and the repository has no local branch and no remote", async () => {
    const { repo, root } = repository();
    git(repo, "checkout", "--quiet", "--detach");
    git(repo, "branch", "--quiet", "-D", "main");
    const made = await createWorktree({ folder: repo, title: "From a commit", root });
    expect(made.baseBranch).toBeNull();
    expect(made.baseCommit).toBe(commitOf(repo, "HEAD"));
    expect([made.branch, localBranches(repo), commitOf(made.worktree, "HEAD")]).toEqual([null, [], made.baseCommit]);
  });

  it("starts at the branch a base names, slashes and all, though a tag of the same name stands at another commit", async () => {
    const { repo, root } = repository();
    git(repo, "tag", "feat/login");
    git(repo, "checkout", "--quiet", "-b", "feat/login");
    const feature = commitFile(repo, "login.txt");
    git(repo, "checkout", "--quiet", "main");
    const made = await createWorktree({ folder: repo, title: "From a feature", root, base: "feat/login" });
    expect(made.baseBranch).toBe("feat/login");
    expect([made.baseCommit, commitOf(made.worktree, "HEAD")]).toEqual([feature, feature]);
    expect(made.baseCommit).not.toBe(commitOf(repo, "refs/tags/feat/login"));
  });

  it("names the folder by the title's slug, by the slug of the name sent where the title leaves none, and by a generated name where neither leaves one", async () => {
    const { repo, root } = repository();
    const korean = await createWorktree({ folder: repo, title: "로그인 버그", name: "amber-heron", root });
    expect(korean.worktree).toBe(join(root, "project", "amber-heron"));
    const titled = await createWorktree({ folder: repo, title: "Fix the login bug", name: "amber-heron", root });
    expect(titled.worktree).toBe(join(root, "project", "fix-the-login-bug"));
    // A name is made a slug as a title is.
    const sent = await createWorktree({ folder: repo, title: "", name: " Quiet Otter! ", root });
    expect(sent.worktree).toBe(join(root, "project", "quiet-otter"));
    // A name already taken gets the number a title already taken gets.
    const again = await createWorktree({ folder: repo, title: "  ", name: "amber-heron", root });
    expect(again.worktree).toBe(join(root, "project", "amber-heron-2"));
    const generated = generateName(() => 0.5);
    const unnamed = await createWorktree({ folder: repo, title: "", root, random: () => 0.5 });
    expect(unnamed.worktree).toBe(join(root, "project", generated));
    const neither = await createWorktree({ folder: repo, title: "버그", name: "이름", root, random: () => 0.5 });
    expect(neither.worktree).toBe(join(root, "project", `${generated}-2`));
    expect(localBranches(repo)).toEqual(["main"]);
  });

  it("starts a work item no base was sent for at the branch the remote's HEAD names, and at neither local branch", async () => {
    const { repo, root } = clone("trunk");
    const remote = commitOf(repo, "refs/remotes/origin/trunk");
    // The local trunk is one commit ahead of the remote's, and the checkout stands on a branch one commit further.
    const local = commitFile(repo, "local.txt");
    git(repo, "checkout", "--quiet", "-b", "feature");
    const feature = commitFile(repo, "feature.txt");
    const made = await createWorktree({ folder: repo, title: "From the remote", root });
    expect(made.baseBranch).toBe("origin/trunk");
    expect(made.baseCommit).toBe(remote);
    expect(new Set([remote, local, feature]).size).toBe(3);
    expect(commitOf(made.worktree, "HEAD")).toBe(remote);
    const fromLocal = await createWorktree({ folder: repo, title: "From the local", root, base: "trunk" });
    expect([fromLocal.baseBranch, fromLocal.baseCommit, commitOf(fromLocal.worktree, "HEAD")]).toEqual(["trunk", local, local]);
    expect(localBranches(repo)).toEqual(["feature", "trunk"]);
  });

  describe("the default base", () => {
    /** A repository whose checkout stands on `feature`, beside the local `main`, and the commit both stand at. */
    function onFeature() {
      const made = repository();
      git(made.repo, "checkout", "--quiet", "-b", "feature");
      return { ...made, commit: commitOf(made.repo, "HEAD") };
    }

    /** Adds remotes to the repository, and plants the branches named as a fetch from them would leave them. Nothing is fetched here, and each remote's folder does not exist, so the fetch a creation runs for a remote's branch fails at once and the cut is at the planted commit. */
    function remotes(made: { repo: string; base: string; commit: string }, names: string[], branches: string[]): void {
      for (const name of names) git(made.repo, "remote", "add", name, join(made.base, `${name}.git`));
      for (const branch of branches) git(made.repo, "update-ref", `refs/remotes/${branch}`, made.commit);
    }

    /** The base a creation without one gets in the repository now. */
    async function defaultBase(made: { repo: string; root: string }): Promise<string | null> {
      const { baseBranch } = await createWorktree({ folder: made.repo, title: "Default", root: made.root });
      // A plan names the same default.
      expect((await planWorktree({ folder: made.repo, title: "Default", root: made.root })).defaultBase).toBe(baseBranch);
      return baseBranch;
    }

    it("is the branch a remote's HEAD names: origin's first, then the other remotes' in the order of their names, and none whose branch the clone does not hold", async () => {
      const made = onFeature();
      remotes(made, ["beta", "origin", "alpha"], ["origin/main", "origin/side", "alpha/dev", "beta/dev"]);
      git(made.repo, "symbolic-ref", "refs/remotes/beta/HEAD", "refs/remotes/beta/dev");
      git(made.repo, "symbolic-ref", "refs/remotes/alpha/HEAD", "refs/remotes/alpha/dev");
      // Origin has no HEAD, and its `main` stands behind another remote's HEAD.
      expect(await defaultBase(made)).toBe("alpha/dev");
      git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/side");
      expect(await defaultBase(made)).toBe("origin/side");
      git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/gone");
      expect(await defaultBase(made)).toBe("alpha/dev");
      git(made.repo, "symbolic-ref", "--delete", "refs/remotes/alpha/HEAD");
      expect(await defaultBase(made)).toBe("beta/dev");
    });

    it("gives in a plan the default branch, the branch a remote's HEAD names without the remote's name, origin's first and the other remotes' in the order of their names, and none where no remote's HEAD stands (scenario 6)", async () => {
      const made = onFeature();
      const plan = () => planWorktree({ folder: made.repo, title: "Default", root: made.root });
      remotes(made, ["beta", "origin", "alpha"], ["origin/main", "alpha/dev", "beta/release/v1"]);
      expect((await plan()).defaultBranch).toBeNull();
      git(made.repo, "symbolic-ref", "refs/remotes/beta/HEAD", "refs/remotes/beta/release/v1");
      expect((await plan()).defaultBranch).toBe("release/v1");
      git(made.repo, "symbolic-ref", "refs/remotes/alpha/HEAD", "refs/remotes/alpha/dev");
      expect((await plan()).defaultBranch).toBe("dev");
      git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
      expect((await plan()).defaultBranch).toBe("main");
    });

    it("is, where no remote's HEAD names one, a remote's branch of the name init.defaultBranch gives, then `main`, then `master`: every name in origin before any in another remote, and all before a local branch", async () => {
      const made = onFeature();
      git(made.repo, "config", "init.defaultBranch", "trunk");
      git(made.repo, "branch", "--quiet", "trunk");
      remotes(made, ["origin", "alpha"], ["origin/master", "origin/main", "origin/trunk", "origin/side", "alpha/trunk"]);
      expect(await defaultBase(made)).toBe("origin/trunk");
      git(made.repo, "update-ref", "-d", "refs/remotes/origin/trunk");
      expect(await defaultBase(made)).toBe("origin/main");
      git(made.repo, "update-ref", "-d", "refs/remotes/origin/main");
      expect(await defaultBase(made)).toBe("origin/master");
      git(made.repo, "update-ref", "-d", "refs/remotes/origin/master");
      expect(await defaultBase(made)).toBe("alpha/trunk");
      // A remote's branch of no such name is no default, and the local branch of the first name is.
      git(made.repo, "update-ref", "-d", "refs/remotes/alpha/trunk");
      expect(await defaultBase(made)).toBe("trunk");
    });

    it("is, where no remote holds one, the local branch of the name init.defaultBranch gives, then `main`, then `master`, then the branch the checkout stands on", async () => {
      const made = onFeature();
      git(made.repo, "config", "init.defaultBranch", "trunk");
      git(made.repo, "branch", "--quiet", "trunk");
      git(made.repo, "branch", "--quiet", "master");
      git(made.repo, "branch", "--quiet", "aaa");
      expect(await defaultBase(made)).toBe("trunk");
      git(made.repo, "branch", "--quiet", "-D", "trunk");
      expect(await defaultBase(made)).toBe("main");
      git(made.repo, "branch", "--quiet", "-D", "main");
      expect(await defaultBase(made)).toBe("master");
      git(made.repo, "branch", "--quiet", "-D", "master");
      // Neither the first branch by name nor the newest: the one the checkout stands on.
      expect(await defaultBase(made)).toBe("feature");
    });

    it("is no remote's branch whose name a local branch bears, which a base's name reads as the local branch", async () => {
      const made = onFeature();
      remotes(made, ["origin"], ["origin/main", "origin/side"]);
      git(made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/side");
      git(made.repo, "branch", "--quiet", "origin/side");
      expect(await defaultBase(made)).toBe("origin/main");
    });

    it("is no local branch that names another ref, which a base's name never reads", async () => {
      const made = repository();
      // An old repository on `master` that keeps `main` as an alias of it.
      git(made.repo, "branch", "--quiet", "-m", "main", "master");
      git(made.repo, "symbolic-ref", "refs/heads/main", "refs/heads/master");
      const plan = await planWorktree({ folder: made.repo, title: "Alias", root: made.root });
      expect([plan.localBases, plan.defaultBase]).toEqual([["master"], "master"]);
      expect((await createWorktree({ folder: made.repo, title: "Alias", root: made.root })).baseBranch).toBe("master");
    });

    it("is read with three git processes: the refs, whose list also marks the branch the checkout stands on, the configured name and the remotes", async () => {
      const made = onFeature();
      let plan: Awaited<ReturnType<typeof planWorktree>> | undefined;
      const started = await traced(async () => {
        plan = await planWorktree({ folder: made.repo, title: "Counted", root: made.root });
      });
      expect([plan?.localBases, plan?.defaultBase]).toEqual([["feature", "main"], "main"]);
      const reads = ["for-each-ref", "config", "remote", "symbolic-ref"];
      expect(started.map((args) => args[0] ?? "").filter((command) => reads.includes(command)).sort()).toEqual(["config", "for-each-ref", "remote"]);
    });
  });

  it("takes the repository's top-level folder when given a folder inside it", async () => {
    const { repo, root } = repository();
    mkdirSync(join(repo, "src"));
    const made = await createWorktree({ folder: join(repo, "src"), title: "From inside", root });
    expect(made.repo).toBe(repo);
    expect(made.worktree).toBe(join(root, "project", "from-inside"));
  });

  it("keeps two work items of one repository apart: each in its own worktree, a file of one absent from the other", async () => {
    const { repo, root } = repository();
    const one = await createWorktree({ folder: repo, title: "One", root });
    const two = await createWorktree({ folder: repo, title: "Two", root });
    writeFileSync(join(one.worktree, "only-in-one.txt"), "one\n");
    expect(existsSync(join(two.worktree, "only-in-one.txt"))).toBe(false);
    expect(existsSync(join(repo, "only-in-one.txt"))).toBe(false);
    expect(existsSync(join(two.worktree, "README.md"))).toBe(true);
    expect(detachedFolders(repo)).toEqual([one.worktree, two.worktree]);
  });

  it("appends -2, then -3, to the folder of a title already taken", async () => {
    const { repo, root } = repository();
    await createWorktree({ folder: repo, title: "Fix the login bug", root });
    const second = await createWorktree({ folder: repo, title: "Fix the login bug", root });
    expect(second.worktree).toBe(join(root, "project", "fix-the-login-bug-2"));
    const third = await createWorktree({ folder: repo, title: "fix the LOGIN bug", root });
    expect(third.worktree).toBe(join(root, "project", "fix-the-login-bug-3"));
  });

  it("takes the name of a branch that exists where no folder bears it, since the creation makes no branch", async () => {
    const { repo, root } = repository();
    git(repo, "branch", "owlery/taken");
    const made = await createWorktree({ folder: repo, title: "Taken", root });
    expect([made.worktree, made.branch, localBranches(repo)]).toEqual([join(root, "project", "taken"), null, ["main", "owlery/taken"]]);
  });

  it("skips a name whose folder exists", async () => {
    const { repo, root } = repository();
    mkdirSync(join(root, "project", "taken"), { recursive: true });
    const made = await createWorktree({ folder: repo, title: "Taken", root });
    expect(made.worktree).toBe(join(root, "project", "taken-2"));
  });

  describe("a branch the person picked", () => {
    it("checks out a local branch as it stands, makes no branch, and starts from the commit the branch shares with the base", async () => {
      const { repo, root } = repository();
      const fork = commitOf(repo, "HEAD");
      git(repo, "checkout", "--quiet", "-b", "feat/login");
      const tip = commitFile(repo, "login.txt");
      git(repo, "checkout", "--quiet", "main");
      commitFile(repo, "later.txt");
      const before = localBranches(repo);
      const made = await createWorktree({ folder: repo, title: "On the feature", root, branch: "feat/login" });
      expect(made).toEqual({ repo, branch: "feat/login", ownsBranch: false, worktree: join(root, "project", "on-the-feature"), baseCommit: fork, baseBranch: "main" });
      expect([localBranches(repo), worktrees(repo)[made.worktree], commitOf(repo, "refs/heads/feat/login")]).toEqual([before, "refs/heads/feat/login", tip]);
    });

    it("starts from the branch's tip where it shares no commit with the base", async () => {
      const { repo, root } = repository();
      git(repo, "checkout", "--quiet", "--orphan", "unrelated");
      const tip = commitFile(repo, "alone.txt");
      git(repo, "checkout", "--quiet", "main");
      expect((await createWorktree({ folder: repo, title: "Unrelated", root, branch: "unrelated" })).baseCommit).toBe(tip);
    });

    it("checks out a remote's branch, fetched first, as a local branch of its name that tracks it, which is Owlery's", async () => {
      const { origin, repo, root } = clone();
      const fork = commitOf(origin, "HEAD");
      git(origin, "checkout", "--quiet", "-b", "remote-only");
      commitFile(origin, "one.txt");
      git(repo, "fetch", "--quiet", "origin");
      // The remote moves after the clone last fetched.
      const tip = commitFile(origin, "two.txt");
      git(origin, "checkout", "--quiet", "main");
      const made = await createWorktree({ folder: repo, title: "From the remote", root, branch: "origin/remote-only" });
      expect(made).toEqual({ repo, branch: "remote-only", ownsBranch: true, worktree: join(root, "project", "from-the-remote"), baseCommit: fork, baseBranch: "origin/main" });
      expect([commitOf(repo, "refs/heads/remote-only"), upstreamOf(repo, "remote-only"), worktrees(repo)[made.worktree]]).toEqual([tip, "refs/remotes/origin/remote-only", "refs/heads/remote-only"]);
    });

    it("checks out the local branch of a remote's branch's name where one stands, and makes none", async () => {
      const { origin, repo, root } = clone();
      git(origin, "branch", "--quiet", "dev");
      git(repo, "fetch", "--quiet", "origin");
      git(repo, "branch", "--quiet", "dev", "origin/dev");
      const before = localBranches(repo);
      const made = await createWorktree({ folder: repo, title: "On dev", root, branch: "origin/dev" });
      expect([made.branch, made.ownsBranch, localBranches(repo), worktrees(repo)[made.worktree]]).toEqual(["dev", false, before, "refs/heads/dev"]);
    });

    it("refuses a branch a worktree has checked out, the main checkout's among them, naming that worktree's folder, and creates nothing", async () => {
      const { repo, root } = repository();
      git(repo, "branch", "--quiet", "feat/login");
      await expect(createWorktree({ folder: repo, title: "On main", root, branch: "main" })).rejects.toThrow(`The branch main is checked out in ${repo}, so a new work item cannot check it out.`);
      expect(existsSync(root)).toBe(false);
      const first = await createWorktree({ folder: repo, title: "First", root, branch: "feat/login" });
      await expect(createWorktree({ folder: repo, title: "Second", root, branch: "feat/login" })).rejects.toThrow(`The branch feat/login is checked out in ${first.worktree}, so a new work item cannot check it out.`);
      expect(existsSync(join(root, "project", "second"))).toBe(false);
    });

    it("refuses a name that is no branch of the repository, and creates nothing", async () => {
      const { repo, root } = repository();
      git(repo, "tag", "v1");
      await expect(createWorktree({ folder: repo, title: "Nowhere", root, branch: "v1" })).rejects.toThrow(`${repo} has no branch v1 to check out`);
      expect([existsSync(root), localBranches(repo)]).toEqual([false, ["main"]]);
    });

    it("removes the local branch it made for a remote's branch where git then refuses to check it out", async () => {
      const { origin, repo, root } = clone();
      git(origin, "branch", "--quiet", "remote-only");
      git(repo, "fetch", "--quiet", "origin");
      // A worktree whose folder was removed by hand stays registered, and git refuses to add another at that folder.
      const gone = await createWorktree({ folder: repo, title: "Refused", root });
      rmSync(gone.worktree, { recursive: true, force: true });
      await expect(createWorktree({ folder: repo, title: "Refused", root, branch: "origin/remote-only" })).rejects.toThrow("already registered");
      expect(localBranches(repo)).toEqual(["main"]);
    });

    /** A clone as `fromRemote` gives it, whose creation makes the branch and is then refused by git over a folder that is still registered, and what the daemon logs until the case's end. */
    async function refusedAfterTheBranch() {
      const made = fromRemote(SHORT_LIMIT_MS);
      rmSync((await createWorktree({ folder: made.repo, title: "Picked", root: made.root })).worktree, { recursive: true, force: true });
      const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
      cleanups.push(() => spy.mockRestore());
      return { ...made, logged: () => spy.mock.calls.map((parts) => parts.join(" ")) };
    }
    it("logs what git left where the removal of a refused creation's branch did not end, and refuses with why git made no worktree", async () => {
      const { base, repo, create, logged } = await refusedAfterTheBranch();
      const { ended } = gitThat(cleanups, base, REMOVES_A_BRANCH, "hang");
      await expect(create()).rejects.toThrow("already registered");
      expect(logged()).toEqual([`The branch remote-only is gone, but git did not say that it finished: ${NOT_ENDED}.`]);
      expect([await ended(), localBranches(repo)]).toEqual([1, ["main"]]);
    });

    it("logs that the branch of a refused creation was not removed where git refuses its removal", async () => {
      const { base, repo, create, logged } = await refusedAfterTheBranch();
      gitThat(cleanups, base, REMOVES_A_BRANCH, "refuse");
      await expect(create()).rejects.toThrow("already registered");
      expect(logged()).toEqual([expect.stringMatching(/^the branch remote-only of a refused creation was not removed: [^]*kept by the stand-in/u)]);
      expect(localBranches(repo)).toEqual(["main", "remote-only"]);
    });

    it("is ended by the caller's signal while git makes the branch, and says so", async () => {
      const { base, repo, create, folder } = fromRemote();
      const ending = new AbortController();
      const { hung, ended } = gitThat(cleanups, base, '[ "$3" = --no-track ]', "hang");
      const refused = create(ending.signal).then(() => "", (error: Error) => error.message);
      await until(() => (hung().length === 1 ? true : undefined), "the making of the branch, which hangs");
      ending.abort();
      expect(await refused).toBe("git branch was ended as Owlery's daemon closed. The branch remote-only stands, with no upstream.");
      expect([existsSync(folder), await ended(), localBranches(repo)]).toEqual([false, 1, ["main", "remote-only"]]);
    });

    it("removes the branch it made with the hooks off: a hook that refuses every removal of a branch holds neither the branch of a creation a `post-checkout` hook refused nor the one whose upstream was not written", async () => {
      const [refused, unwritten] = [fromRemote(), fromRemote()];
      for (const { repo } of [refused, unwritten]) standIn(join(repo, ".git", "hooks", "reference-transaction"), 'case "$(cat)" in *" 0000000000000000000000000000000000000000 refs/heads/"*) exit 1 ;; esac\nexit 0');
      standIn(join(refused.repo, ".git", "hooks", "post-checkout"), 'echo "refused by the hook" >&2\nexit 3');
      writeFileSync(unwritten.lock, "");
      await expect(refused.create()).rejects.toThrow(/^refused by the hook$/u);
      await expect(unwritten.create()).rejects.toThrow("could not lock config file");
      expect([localBranches(refused.repo), localBranches(unwritten.repo), existsSync(refused.folder)]).toEqual([["main"], ["main"], false]);
    });

    /** A clone whose `origin` holds `remote-only`, which no local branch of the clone names, and a creation from it. */
    function fromRemote(configLimitMs?: number) {
      const made = clone();
      git(made.origin, "branch", "--quiet", "remote-only");
      git(made.repo, "fetch", "--quiet", "origin");
      return { ...made, create: (ended?: AbortSignal) => createWorktree({ folder: made.repo, title: "Picked", root: made.root, branch: "origin/remote-only", configLimitMs, ended }), folder: join(made.root, "project", "picked"), lock: join(made.repo, ".git", "config.lock") };
    }

    it("refuses with git's words where another process holds the lock of the config, with no folder and no local branch left, and makes the branch with its upstream once the lock is gone (A9)", async () => {
      const { repo, create, folder, lock } = fromRemote();
      writeFileSync(lock, "");
      const refused = await create().then(() => "", (error: Error) => error.message);
      expect(refused).toContain("could not lock config file");
      // Git's hints would name the branch that is gone.
      expect(refused).not.toContain("hint:");
      expect([localBranches(repo), existsSync(folder)]).toEqual([["main"], false]);
      rmSync(lock);
      await create();
      expect([localBranches(repo), upstreamOf(repo, "remote-only")]).toEqual([["main", "remote-only"], "refs/remotes/origin/remote-only"]);
    });

    it("leaves a branch of the name another process made after the creation read that none stood (A9)", async () => {
      const { base, repo, create, folder } = fromRemote();
      const held = heldConfigLock(cleanups, base, repo, '[ "$3" = --no-track ]');
      const refused = create().then(() => "", (error: Error) => error.message);
      await until(() => (held.holding() ? true : undefined), "the making of the branch, held");
      git(repo, "branch", "--quiet", "--no-track", "remote-only", "main~0");
      held.release();
      expect(await refused).toBe("fatal: a branch named 'remote-only' already exists");
      expect([localBranches(repo), existsSync(folder)]).toEqual([["main", "remote-only"], false]);
    });

    it("says that the branch was not removed again where git refuses its removal", async () => {
      const { base, repo, create, lock } = fromRemote();
      writeFileSync(lock, "");
      gitThat(cleanups, base, REMOVES_A_BRANCH, "refuse");
      const refused = await create().then(() => "", (error: Error) => error.message);
      expect(refused).toContain("The branch remote-only was not removed again: ");
      expect(refused).toContain("kept by the stand-in");
      expect(localBranches(repo)).toEqual(["main", "remote-only"]);
    });

    it("says that the branch is gone where git was ended once it had removed it again", async () => {
      const { base, repo, create, folder, lock } = fromRemote(SHORT_LIMIT_MS);
      writeFileSync(lock, "");
      const { ended } = gitThat(cleanups, base, REMOVES_A_BRANCH, "hang");
      const refused = await create().then(() => "", (error: Error) => error.message);
      expect(refused).toContain("could not lock config file");
      expect(refused.split("\n").at(-1)).toBe(`The branch remote-only is gone, but git did not say that it finished: ${NOT_ENDED}`);
      expect([await ended(), localBranches(repo), existsSync(folder)]).toEqual([1, ["main"], false]);
    });

    it("says that git was ended, and that the branch stands, where a hook of the repository held the making of the branch until the limit", async () => {
      const { repo, create, folder } = fromRemote(SHORT_LIMIT_MS);
      const { ended } = hangingHook(cleanups, repo, at("committed", "refs/heads/remote-only"));
      expect(await create().then(() => "", (error: Error) => error.message)).toBe(`${NOT_ENDED}. The branch remote-only stands, with no upstream.`);
      expect([await ended(), localBranches(repo), existsSync(folder)]).toEqual([1, ["main", "remote-only"], false]);
    });
  });

  it("names in its plan the branch a making would give now and, for each branch a worktree has checked out, the main checkout's among them, that worktree's folder", async () => {
    const { repo, root } = repository();
    git(repo, "branch", "--quiet", "feat/login");
    git(repo, "branch", "--quiet", "owlery/next");
    const picked = await createWorktree({ folder: repo, title: "Picked", root, branch: "feat/login" });
    await createWorktree({ folder: repo, title: "Detached", root });
    const plan = await planWorktree({ folder: repo, title: "Next", root });
    expect([plan.branch, plan.worktree, plan.held]).toEqual(["owlery/next-2", join(root, "project", "next"), [{ branch: "main", folder: repo }, { branch: "feat/login", folder: picked.worktree }]]);
    expect((await planWorktree({ folder: repo, title: "", name: "amber-heron", root })).branch).toBe("owlery/amber-heron");
  });

  it("refuses a folder outside any git repository, and creates nothing", async () => {
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-not-a-repo-")));
    cleanups.push(() => rmSync(base, { recursive: true, force: true }));
    const folder = join(base, "plain");
    mkdirSync(folder);
    const root = join(base, "worktrees");
    await expect(createWorktree({ folder, title: "Anything", root })).rejects.toThrow(`${folder} is not inside a git repository`);
    expect(existsSync(root)).toBe(false);
    expect(readdirSync(folder)).toEqual([]);
  });

  it("refuses a folder that does not exist", async () => {
    const { base, root } = repository();
    const folder = join(base, "missing");
    await expect(createWorktree({ folder, title: "Anything", root })).rejects.toThrow(`${folder} is not inside a git repository`);
    expect(existsSync(root)).toBe(false);
  });
});

describe("the base a person chose for a repository", () => {
  it("is the default base of a plan and the base of a creation without one, where the repository still lists it, and is passed over where it does not", async () => {
    const made = repository();
    git(made.repo, "branch", "--quiet", "develop");
    const asked: string[] = [];
    const chosenBase = (repo: string): string | null => {
      asked.push(repo);
      return "develop";
    };
    mkdirSync(join(made.repo, "src"));
    const plan = await planWorktree({ folder: join(made.repo, "src"), title: "Planned", root: made.root, chosenBase });
    expect([plan.defaultBase, plan.localBases]).toEqual(["develop", ["main", "develop"]]);
    const place = await createWorktree({ folder: made.repo, title: "On develop", root: made.root, chosenBase });
    expect(place.baseBranch).toBe("develop");
    // The repository is named by its top-level folder, whatever folder inside it was sent.
    expect(asked).toEqual([made.repo, made.repo]);
    // A base that is sent stands before the one chosen for the repository.
    expect((await createWorktree({ folder: made.repo, title: "On main", root: made.root, base: "main", chosenBase })).baseBranch).toBe("main");
    git(made.repo, "branch", "--quiet", "-D", "develop");
    expect((await planWorktree({ folder: made.repo, title: "Planned", root: made.root, chosenBase })).defaultBase).toBe("main");
    expect((await createWorktree({ folder: made.repo, title: "Develop is gone", root: made.root, chosenBase })).baseBranch).toBe("main");
    // No base is chosen: the repository's own default.
    expect((await planWorktree({ folder: made.repo, title: "Planned", root: made.root, chosenBase: () => null })).defaultBase).toBe("main");
  });
});

describe("renaming a work item's branch", () => {
  it("plans owlery/<slug of the name> for a branch with no upstream that no remote holds, with -2 where another branch bears the name, and renames nothing", async () => {
    const { repo, root } = clone();
    const made = await branchedWorktree({ folder: repo, title: "First name", root });
    expect(await planBranchRename(repo, made.branch, "  Second name!  ", true)).toEqual({ branch: "owlery/second-name", blocked: null });
    git(repo, "branch", "--quiet", "owlery/second-name");
    expect(await planBranchRename(repo, made.branch, "Second name", true)).toEqual({ branch: "owlery/second-name-2", blocked: null });
    git(repo, "branch", "--quiet", "owlery/second-name-2");
    expect(await planBranchRename(repo, made.branch, "Second name", true)).toEqual({ branch: "owlery/second-name-3", blocked: null });
    expect(worktrees(repo)[made.worktree]).toBe("refs/heads/owlery/first-name");
  });

  it("says that a name which leaves no slug names no branch, and that a name whose branch the work item has changes none, the numbered one among them", async () => {
    const { repo, root } = repository();
    await branchedWorktree({ folder: repo, title: "Same name", root });
    const second = await branchedWorktree({ folder: repo, title: "Same name", root });
    expect(second.branch).toBe("owlery/same-name-2");
    expect(await planBranchRename(repo, second.branch, " ?! ", true)).toEqual({ branch: null, blocked: "The name leaves no letter or digit to name a branch by." });
    // `owlery/same-name` is another work item's, so the name gives the branch the work item already has.
    expect(await planBranchRename(repo, second.branch, "Same name", true)).toEqual({ branch: "owlery/same-name-2", blocked: "The branch is already owlery/same-name-2." });
  });

  it("says that a branch with an upstream keeps its name, and so does one a remote holds under its name with no upstream", async () => {
    const { repo, root } = clone();
    const tracked = await branchedWorktree({ folder: repo, title: "Tracked", root });
    git(repo, "push", "--quiet", "-u", "origin", tracked.branch);
    expect(upstreamOf(repo, tracked.branch)).toBe("refs/remotes/origin/owlery/tracked");
    expect(await planBranchRename(repo, tracked.branch, "Other", true)).toEqual({ branch: "owlery/other", blocked: "The branch owlery/tracked has an upstream, origin/owlery/tracked, so it keeps its name." });
    const pushed = await branchedWorktree({ folder: repo, title: "Pushed", root });
    git(repo, "push", "--quiet", "origin", pushed.branch);
    expect(upstreamOf(repo, pushed.branch)).toBe("");
    expect(await planBranchRename(repo, pushed.branch, "Other", true)).toEqual({ branch: "owlery/other", blocked: "The remote origin holds a branch owlery/pushed, so the branch keeps its name." });
    // A remote's branch of a longer name is not the branch's.
    const short = await branchedWorktree({ folder: repo, title: "Push", root });
    expect(await planBranchRename(repo, short.branch, "Other", true)).toEqual({ branch: "owlery/other", blocked: null });
  });

  it("says that a branch which is gone cannot be renamed", async () => {
    const { repo } = repository();
    expect(await planBranchRename(repo, "owlery/gone", "Other", true)).toEqual({ branch: "owlery/other", blocked: "The branch owlery/gone is gone." });
  });

  it("says that a branch Owlery did not make keeps its name", async () => {
    const { repo, root } = repository();
    const picked = await branchedWorktree({ folder: repo, title: "Picked", root });
    expect(await planBranchRename(repo, picked.branch, "Other", false)).toEqual({ branch: "owlery/other", blocked: "The branch owlery/picked is not one Owlery made, so it keeps its name." });
    expect(await planBranchRename(repo, picked.branch, "Other", true)).toEqual({ branch: "owlery/other", blocked: null });
  });
});

describe("making the branch of a work item with no branch yet", () => {
  /** A worktree a creation made with no branch picked: its `HEAD` detached at the base commit, which `main` holds. */
  async function detached(made: { repo: string; root: string }, title: string) {
    return (await createWorktree({ folder: made.repo, title, root: made.root })).worktree;
  }

  /** The path of a file or folder in a worktree's own git folder, whole. */
  const gitPath = (worktree: string, name: string): string => git(worktree, "rev-parse", "--path-format=absolute", "--git-path", name).trim();

  it("names the branch owlery/<slug of the title>, owlery/<slug of the worktree's folder> where the title leaves none, with -2, -3 and so on while a local branch bears the name", async () => {
    const { repo, root } = repository();
    const folder = join(root, "project", "eager-heron");
    expect(await branchName(repo, "  Fix the login bug!  ", folder)).toBe("owlery/fix-the-login-bug");
    expect(await branchName(repo, " ?! ", folder)).toBe("owlery/eager-heron");
    git(repo, "branch", "--quiet", "owlery/fix-the-login-bug");
    expect(await branchName(repo, "Fix the login bug", folder)).toBe("owlery/fix-the-login-bug-2");
    git(repo, "branch", "--quiet", "owlery/fix-the-login-bug-2");
    expect(await branchName(repo, "Fix the login bug", folder)).toBe("owlery/fix-the-login-bug-3");
  });

  it("says what a worktree with no branch holds for one: the branch its HEAD names, or a commit no local branch, no remote's branch and no tag holds other than the commit it was checked out at, and nothing where HEAD stands at a commit one of them holds or git cannot say", async () => {
    const made = clone();
    const { worktree, baseCommit } = await createWorktree({ folder: made.repo, title: "Standing", root: made.root });
    expect(await headStands(worktree, baseCommit)).toBeNull();
    const lone = commitFile(worktree, "lone.txt");
    expect(await headStands(worktree, baseCommit)).toEqual({ commit: lone });
    git(made.repo, "tag", "kept", lone);
    expect(await headStands(worktree, baseCommit)).toBeNull();
    git(made.repo, "tag", "--delete", "kept");
    git(made.repo, "branch", "--quiet", "other", lone);
    expect(await headStands(worktree, baseCommit)).toBeNull();
    git(made.repo, "branch", "--quiet", "-D", "other");
    git(worktree, "push", "--quiet", "origin", "HEAD:refs/heads/elsewhere");
    expect(await headStands(worktree, baseCommit)).toBeNull();
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await headStands(worktree, baseCommit)).toEqual({ branch: "fix/x" });
    expect(await headStands(join(made.base, "missing"), baseCommit)).toBeNull();
  });

  it("gives no commit for a worktree detached at a base branch since deleted or rewritten, which no ref holds then, and gives the commit made there after", async () => {
    const made = repository();
    git(made.repo, "branch", "--quiet", "feature");
    const featureTip = commitFile(made.repo, "feature.txt");
    git(made.repo, "branch", "--quiet", "--force", "feature", featureTip);
    git(made.repo, "reset", "--quiet", "--hard", "HEAD~1");
    const { worktree, baseCommit } = await createWorktree({ folder: made.repo, title: "Gone base", root: made.root, base: "feature" });
    expect(baseCommit).toBe(featureTip);
    git(made.repo, "branch", "--quiet", "-D", "feature");
    // No ref holds the base commit now, and it is still no commit made in the worktree.
    expect(git(worktree, "rev-list", "-1", "HEAD", "--not", "--branches", "--remotes", "--tags", "--").trim()).toBe(baseCommit);
    expect(await headStands(worktree, baseCommit)).toBeNull();
    const first = commitFile(worktree, "first.txt");
    expect(await headStands(worktree, baseCommit)).toEqual({ commit: first });
  });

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

  it("plans the branch a rename makes for a work item with no branch, and says why none is made where an operation is under way in the worktree or its HEAD names a branch", async () => {
    const made = repository();
    const worktree = await detached(made, "Standing");
    expect(await planBranchMaking(made.repo, worktree, "Fix the login bug")).toEqual({ branch: "owlery/fix-the-login-bug", blocked: null });
    expect(await planBranchMaking(made.repo, worktree, " ?! ")).toEqual({ branch: "owlery/standing", blocked: null });
    const marker = gitPath(worktree, "MERGE_HEAD");
    writeFileSync(marker, `${git(worktree, "rev-parse", "HEAD").trim()}\n`);
    expect(await planBranchMaking(made.repo, worktree, "Fix the login bug")).toEqual({ branch: "owlery/fix-the-login-bug", blocked: "The branch cannot be made while a merge is under way in the worktree." });
    rmSync(marker);
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await planBranchMaking(made.repo, worktree, "Fix the login bug")).toEqual({ branch: "owlery/fix-the-login-bug", blocked: "The worktree is on the branch fix/x, which becomes the work item's at Owlery's next read." });
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["fix/x", "main"]);
    expect((await planBranchMaking(made.repo, join(made.base, "missing"), "Fix the login bug")).blocked).toMatch(/\S/u);
  });
});
