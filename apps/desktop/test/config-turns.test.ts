// layer: process
// The turns of a repository's git `config` (`src/daemon/config-turns.ts`): the
// daemon's writers of that file on real git, one at a time in one repository
// while a stand-in for `git` holds the file's lock, and the module's own
// order after a write that fails and between two repositories. Two chains of
// a running daemon that push at once are `daemon-usage-hold.test.ts`'s.
import { rmSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { renameBranch } from "../src/daemon/branch-rename";
import { inConfigTurn } from "../src/daemon/config-turns";
import { pushCommit, writeUpstream } from "../src/daemon/github";
import { removeBranch } from "../src/daemon/worktree-loss";
import { createWorktree } from "../src/daemon/worktrees";
import { type HeldConfigLock, TURN_READ, heldConfigLock, oneAtATime } from "./held-config-lock";
import { at, hangingHook, SHORT_LIMIT_MS } from "./hanging-hook";
import { branchedWorktree, commitFile, git } from "./repositories";
import { pause, until } from "./waits";
import { cleanups, clone, repository, upstreamOf } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Pushes the commit to the remote's branch of the branch's name from the folder, as the pull request stage does. */
async function pushed(cwd: string, branch: string, commit: string): Promise<void> {
  const cli = { env: { ...process.env } as Record<string, string>, cwd, limitMs: 60_000 };
  await pushCommit(cli, "origin", commit, branch);
  await writeUpstream(cli, "origin", branch, branch);
}

/** What the repository's own `config` holds of the branch, each key without the branch's name, with its value. */
const sectionOf = (repo: string, branch: string): string[] =>
  git(repo, "config", "--local", "--list")
    .split("\n")
    .filter((line) => line.startsWith(`branch.${branch}.`))
    .map((line) => line.slice(`branch.${branch}.`.length));

/** Waits until as many writes as `count` have asked which repository's turn they take, or one that took none failed on the lock, and then lets time pass in which a write that waits for no turn would begin. */
async function asked(held: HeldConfigLock, count: number): Promise<void> {
  await until(() => (held.ended().filter((line) => line === TURN_READ).length >= count || held.writes().some((line) => /^ended [^0]/u.test(line)) ? true : undefined), `${String(count)} writes that asked for the turn`, { read: () => [held.ended(), held.writes()] });
  await pause(300, "no write begins while another holds the lock");
}

describe("the daemon's writes of one repository's config", () => {
  it("writes the upstreams of two worktrees' branches pushed at once one after the other, and both stand (T1)", async () => {
    const { base, repo, root } = clone();
    const [one, two] = [await branchedWorktree({ folder: repo, title: "One", root }), await branchedWorktree({ folder: repo, title: "Two", root })];
    const commits = [commitFile(one.worktree, "one.txt"), commitFile(two.worktree, "two.txt")] as const;
    const held = heldConfigLock(cleanups, base, repo);
    const pushes = Promise.allSettled([pushed(one.worktree, one.branch, commits[0]), pushed(two.worktree, two.branch, commits[1])]);
    await until(() => (held.holding() ? true : undefined), "the first write, holding the lock");
    await asked(held, 2);
    expect(held.writes()).toHaveLength(1);
    held.release();
    expect((await pushes).map(({ status }) => status)).toEqual(["fulfilled", "fulfilled"]);
    expect(oneAtATime(held.writes()), JSON.stringify(held.writes())).toBe(true);
    expect([one, two].map(({ branch }) => upstreamOf(repo, branch))).toEqual([one, two].map(({ branch }) => `refs/remotes/origin/${branch}`));
  });

  it("renames a branch, makes one that tracks a remote's and removes one only after a push's write of the upstream, each with its section of the config (T2)", async () => {
    const { base, origin, repo, root } = clone();
    git(origin, "branch", "--quiet", "remote-only");
    git(repo, "fetch", "--quiet", "origin");
    const { worktree, branch } = await branchedWorktree({ folder: repo, title: "Pushed", root });
    const commit = commitFile(worktree, "one.txt");
    for (const name of ["old", "gone"]) {
      git(repo, "branch", "--quiet", name);
      git(repo, "config", `branch.${name}.description`, name);
    }
    const held = heldConfigLock(cleanups, base, repo);
    const push = pushed(worktree, branch, commit);
    await until(() => (held.holding() ? true : undefined), "the push's write, holding the lock");
    const beside = Promise.allSettled([renameBranch(repo, "old", "new"), createWorktree({ folder: repo, title: "Picked", root, branch: "origin/remote-only" }), removeBranch(repo, "gone")]);
    await asked(held, 4);
    expect(held.writes()).toEqual([`began config branch.${branch}.remote origin`]);
    held.release();
    await push;
    expect((await beside).map(({ status }) => status)).toEqual(["fulfilled", "fulfilled", "fulfilled"]);
    expect(oneAtATime(held.writes()), JSON.stringify(held.writes())).toBe(true);
    expect(["old", "new", "gone", "remote-only", branch].map((name) => sectionOf(repo, name))).toEqual([[], ["description=old"], [], ["remote=origin", "merge=refs/heads/remote-only"], ["remote=origin", `merge=refs/heads/${branch}`]]);
  });

  it("holds a push's write of the upstream until the branch of a creation git refused is removed (T2)", async () => {
    const { base, origin, repo, root } = clone();
    git(origin, "branch", "--quiet", "remote-only");
    git(repo, "fetch", "--quiet", "origin");
    const { worktree, branch } = await branchedWorktree({ folder: repo, title: "Pushed", root });
    const commit = commitFile(worktree, "one.txt");
    // A worktree whose folder was removed by hand stays registered, and git refuses to add another at that folder.
    const gone = await createWorktree({ folder: repo, title: "Refused", root });
    rmSync(gone.worktree, { recursive: true, force: true });
    const held = heldConfigLock(cleanups, base, repo, '[ "$2" = -D ]');
    const refused = createWorktree({ folder: repo, title: "Refused", root, branch: "origin/remote-only" }).then(
      () => "",
      (error: Error) => error.message,
    );
    await until(() => (held.holding() ? true : undefined), "the removal of the creation's branch, holding the lock");
    const push = pushed(worktree, branch, commit);
    // The creation asked for its turn twice, at the making and at the removal.
    await asked(held, 3);
    expect(held.writes().at(-1)).toBe("began branch -D -- remote-only");
    held.release();
    await push;
    expect(await refused).toContain("already registered");
    expect([sectionOf(repo, "remote-only"), upstreamOf(repo, branch)]).toEqual([[], `refs/remotes/origin/${branch}`]);
  });

  it.each(["a rename", "a removal"])("runs a push's write of the upstream behind %s a hook of the repository held, once the limit ended it and what it left was put back (A8)", async (act) => {
    const { repo, root } = clone();
    const { worktree, branch } = await branchedWorktree({ folder: repo, title: "Pushed", root });
    const commit = commitFile(worktree, "one.txt");
    git(repo, "branch", "--quiet", "old");
    const { hung } = hangingHook(cleanups, repo, at("committed", "refs/heads/old"));
    const ends: string[] = [];
    const hanging = (act === "a rename" ? renameBranch(repo, "old", "new", SHORT_LIMIT_MS) : removeBranch(repo, "old", SHORT_LIMIT_MS)).then(
      () => ends.push(act),
      () => ends.push(act),
    );
    await until(() => (hung().length === 1 ? true : undefined), "the hook that hangs");
    const push = pushed(worktree, branch, commit).then(() => ends.push("the push"));
    await Promise.all([hanging, push]);
    expect(ends).toEqual([act, "the push"]);
    expect(upstreamOf(repo, branch)).toBe(`refs/remotes/origin/${branch}`);
    expect(git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/old", "refs/heads/new").trim()).toBe(act === "a rename" ? "old" : "");
  });
});

describe("a turn of a repository's config", () => {
  /** A turn asked for in the repository, whether what it runs has begun, and its end or failure, which the case gives. */
  function turn(repo: string) {
    const act = { began: false, end: (): void => undefined, fail: (_: Error): void => undefined };
    const done = inConfigTurn(repo, () => {
      act.began = true;
      return new Promise<void>((resolve, reject) => Object.assign(act, { end: resolve, fail: reject }));
    });
    return Object.assign(act, { done, begins: () => until(() => (act.began ? true : undefined), "the turn's own begin") });
  }

  it("begins once the one before it has ended, one that failed too, whose caller gets its error, and holds the next while it runs (T3)", async () => {
    const { repo } = repository();
    const first = turn(repo);
    await first.begins();
    const second = turn(repo);
    await pause(300, "the second does not begin while the first runs");
    expect(second.began).toBe(false);
    first.fail(new Error("git's words"));
    await expect(first.done).rejects.toThrow("git's words");
    await second.begins();
    const third = turn(repo);
    await pause(300, "the third does not begin while the second runs");
    expect(third.began).toBe(false);
    second.end();
    await third.begins();
    third.end();
    await Promise.all([second.done, third.done]);
  });

  it("holds back no turn of another repository (T4)", async () => {
    const [one, other] = [repository("one"), repository("other")];
    const first = turn(one.repo);
    await first.begins();
    expect(await inConfigTurn(other.repo, () => Promise.resolve("ran"))).toBe("ran");
    first.end();
    await first.done;
  });

  it("runs in a folder git names no repository for (H1)", async () => {
    const { base } = repository();
    expect(await inConfigTurn(base, () => Promise.resolve("ran"))).toBe("ran");
  });
});
