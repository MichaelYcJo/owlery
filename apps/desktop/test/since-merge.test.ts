// layer: process
// How far a merged work item's branch goes past what merged
// (`src/daemon/since-merge.ts`, issue #2013): the count at a head, by each
// way a pull request merges and each state a clone can be in, and when the
// daemon reads it again. The repository `origin` of each case stands in for
// GitHub: a merge there is a commit made in it, which the clone holds once it
// fetched. How the count reaches the lists is `daemon-since-merge.test.ts`'s.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseStands } from "../src/daemon/branch-since-base";
import type { Held } from "../src/daemon/repositories";
import { type SinceMergeAt, SinceMergeSubject, UNKNOWN_REST_MS, sinceMerge } from "../src/daemon/since-merge";
import type { PullRequest } from "../src/shared/protocol-github";
import { branchedWorktree, git, temporaryClone, traced } from "./repositories";
import { cleanups, commitOf } from "./worktrees-cases";
import { world } from "./worlds";

afterEach(() => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const DIRECTORY = "agentory/threads/1-item";

/** Writes each file into the folder, commits whatever the folder holds, and gives the commit. */
function committed(folder: string, subject: string, files: Record<string, string>): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(folder, path, ".."), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
  return commitOf(folder, "HEAD");
}
/** One commit of code of the name. */
const code = (folder: string, name: string): string => committed(folder, `feat: ${name}`, { [`src/${name}.ts`]: `${name}\n` });

/** A clone whose work item's branch, cut from `origin/main`, holds a commit of code and one of its records, both pushed to `origin`, and the head GitHub holds of its pull request. */
const pushed = world(async () => {
  const { base, origin, repo, root } = temporaryClone();
  const at = await branchedWorktree({ folder: repo, title: "Merged", root, base: "origin/main" });
  code(at.worktree, "one");
  const head = committed(at.worktree, "docs: record the work", { [`${DIRECTORY}/routing.md`]: "routing\n" });
  git(at.worktree, "push", "--quiet", "origin", at.branch);
  return { base, origin, repo, worktree: at.worktree, branch: at.branch, baseCommit: at.baseCommit!, head };
});

/** A copy of that world, with the acts of a person and of GitHub in it, and the count against the pull request they left. */
async function stood() {
  const copy = await pushed.copy(cleanups);
  const { origin, repo, worktree, branch, baseCommit, head } = copy;
  const pull: Pick<PullRequest, "url" | "head" | "pushed" | "mergeCommit" | "base"> = { url: "https://github.com/owner/project/pull/7", head, pushed: head, base: "main" };
  /** GitHub's merge of the branch as `origin` holds it, by a squash, a merge commit or a rebase, and the commit it merged as. */
  const merges = (method: "squash" | "merge" | "rebase"): void => {
    pull.head = commitOf(origin, branch);
    if (method === "squash") {
      git(origin, "merge", "--quiet", "--squash", branch);
      git(origin, "commit", "--quiet", "-m", "feat: the work (#7)");
    } else if (method === "merge") git(origin, "merge", "--quiet", "--no-ff", "-m", "Merge pull request #7", branch);
    else git(origin, "cherry-pick", `${git(origin, "merge-base", "main", branch).trim()}..${branch}`);
    pull.mergeCommit = commitOf(origin, "main");
  };
  /** The head and the base the count is read at, as the daemon's read of the branch gives them. */
  const at = async (base: string | null = "origin/main", directory: string | null = DIRECTORY): Promise<SinceMergeAt> => {
    const now = commitOf(worktree, "HEAD");
    return { baseCommit, head: now, directory, ...(base === null ? { base: null, distance: null } : await baseStands(repo, base, now)) };
  };
  const count = async (...asked: Parameters<typeof at>): Promise<number | null> => sinceMerge(repo, await at(...asked), pull);
  return { ...copy, pull, merges, at, count, fetch: () => git(repo, "fetch", "--quiet", "--prune", "origin") };
}

describe("how far a merged work item's branch goes past what merged", () => {
  it.each(["squash", "merge", "rebase"] as const)("counts none at the head a %s merged, before and after a fetch, and each commit of code the branch gains after it (S8)", async (method) => {
    const { origin, worktree, merges, count, fetch } = await stood();
    // The base moved on GitHub first, so a rebase writes other commits.
    code(origin, "others");
    merges(method);
    expect(await count()).toBe(0);
    fetch();
    expect(await count()).toBe(0);
    code(worktree, "two");
    code(worktree, "three");
    expect(await count()).toBe(2);
  });

  it("leaves out a commit of the records alone, also where the head tells no directory of the work item, and then one of another work item's records too, while a commit that changes a file beside the records counts (S10)", async () => {
    const { worktree, merges, count, fetch } = await stood();
    merges("squash");
    fetch();
    committed(worktree, "chore: record the person's reversal", { [`${DIRECTORY}/decisions.md`]: "reversed\n" });
    expect(await count()).toBe(0);
    expect(await count("origin/main", null)).toBe(0);
    committed(worktree, "docs: another work item's records", { "agentory/threads/2-other/routing.md": "routing\n" });
    expect([await count(), await count("origin/main", null)]).toEqual([1, 0]);
    committed(worktree, "chore: code and records", { [`${DIRECTORY}/decisions.md`]: "again\n", "src/two.ts": "two\n" });
    expect([await count(), await count("origin/main", null)]).toEqual([2, 1]);
  });

  it("leaves out the merge that took the base and the squash back, and the base's own commits, also where the stored base is a local branch that stayed behind, is gone or was never stored, while the branch's own commits count (S11)", async () => {
    const { origin, worktree, merges, count, fetch } = await stood();
    code(origin, "others-before");
    merges("squash");
    code(origin, "others-after");
    fetch();
    git(worktree, "merge", "--quiet", "--no-edit", "origin/main");
    // The clone's own `main` stands at the first commit.
    for (const base of ["origin/main", "main", "gone", null]) expect([base, await count(base)]).toEqual([base, 0]);
    code(worktree, "two");
    for (const base of ["origin/main", "main", "gone", null]) expect([base, await count(base)]).toEqual([base, 1]);
  });

  it("takes the base from the stored base where the pull request names none, and what merged from its merge commit where neither is known", async () => {
    const { origin, worktree, pull, merges, count, fetch } = await stood();
    code(origin, "others-before");
    merges("squash");
    fetch();
    git(worktree, "merge", "--quiet", "--no-edit", "origin/main");
    delete pull.base;
    expect(await count(null)).toBe(0);
    code(origin, "others-after");
    fetch();
    git(worktree, "merge", "--quiet", "--no-edit", "origin/main");
    expect(await count("origin/main")).toBe(0);
    // Nothing tells the base's later commit from the branch's own then.
    expect(await count(null)).toBe(1);
  });

  /**
   * The clone after a squash of the branch it fetched and one commit of code
   * past it, with a second remote whose `main` a push of the branch moved to
   * that commit. `called` names the remote the pull request merged on and the
   * other, and the first's address is `address`, which git reads as the folder
   * `origin` stands in, so a fetch works.
   */
  async function deployed(address: string, [called, other]: readonly [string, string] = ["origin", "staging"], otherAddress?: string) {
    const made = await stood();
    const { base, origin, repo, worktree, branch, merges, fetch } = made;
    merges("squash");
    fetch();
    code(worktree, "two");
    if (called !== "origin") git(repo, "remote", "rename", "origin", called);
    git(repo, "config", `url.${origin}.insteadOf`, address);
    git(repo, "remote", "set-url", called, address);
    const deploys = join(base, "deploys.git");
    git(base, "clone", "--quiet", "--bare", origin, deploys);
    if (otherAddress !== undefined) git(repo, "config", `url.${deploys}.insteadOf`, otherAddress);
    git(repo, "remote", "add", other, otherAddress ?? deploys);
    /** Every commit the branch holds, the one past the merge among them, on the other remote's `main`. */
    const deploy = (): void => void git(repo, "push", "--quiet", "--force", other, `${branch}:main`);
    return { ...made, deploy, fetchFrom: (remote: string) => git(repo, "fetch", "--quiet", remote) };
  }

  it.each([
    ["https://github.com/owner/project.git", ["origin", "staging"], undefined],
    ["https://someone@github.com/Owner/Project", ["upstream", "origin"], "git@github.com:someone/project.git"],
    ["git@github.com:owner/project.git", ["team/project", "deploys"], "https://git.example.com/owner/project"],
    ["ssh://git@github.com/owner/project", ["github", "origin"], "https://github.com/owner/project-site"],
  ] as const)("takes the base from the remote at %s that the pull request merged on, and from no other a push brought the branch to, whatever the two are called (#2013)", async (address, called, otherAddress) => {
    const { origin, worktree, count, deploy, fetchFrom } = await deployed(address, called, otherAddress);
    // The work item's stored base is the clone's own `main`, which stays at the first commit.
    expect(await count("main")).toBe(1);
    deploy();
    expect(await count("main")).toBe(1);
    // What the branch takes from the base of that remote is the base's own.
    code(origin, "others-after");
    fetchFrom(called[0]);
    git(worktree, "merge", "--quiet", "--no-edit", `refs/remotes/${called[0]}/main`);
    expect(await count("main")).toBe(1);
  });

  it("takes the base from each of two remotes of one repository, so one that no fetch brought up to date hides none of the other's (#2013)", async () => {
    const { origin, repo, worktree, count, fetchFrom } = await deployed("https://github.com/owner/project.git");
    git(repo, "remote", "add", "over-ssh", "git@github.com:owner/project.git");
    git(repo, "config", "--add", `url.${origin}.insteadOf`, "git@github.com:owner/project.git");
    code(origin, "others-after");
    fetchFrom("over-ssh");
    git(worktree, "merge", "--quiet", "--no-edit", "refs/remotes/over-ssh/main");
    expect(await count("main")).toBe(1);
  });

  it("takes every remote's branch of the base's name for the base where no remote's address names the pull request's repository, as an alias of the person's SSH configuration does not (#2013)", async () => {
    const { origin, worktree, count, deploy, fetchFrom } = await deployed("git@work:owner/project.git");
    code(origin, "others-after");
    fetchFrom("origin");
    git(worktree, "merge", "--quiet", "--no-edit", "refs/remotes/origin/main");
    expect(await count("main")).toBe(1);
    // Nothing tells the remote the person deploys from the one the pull request merged on.
    deploy();
    expect(await count("main")).toBe(0);
  });

  it("counts none where the base holds the branch again, as after a second merge commit of it", async () => {
    const { origin, worktree, branch, merges, count, fetch } = await stood();
    merges("merge");
    code(worktree, "two");
    git(worktree, "push", "--quiet", "origin", branch);
    git(origin, "merge", "--quiet", "--no-ff", "-m", "Merge pull request #8", branch);
    fetch();
    expect(await count()).toBe(0);
  });

  it("gives no count where GitHub brought the branch up right before the merge and the clone does not hold that head, but none is left where the branch holds nothing past the last push, and a fetch that brings the head gives the count (S12, S13)", async () => {
    const { origin, repo, worktree, branch, pull, merges, count, fetch } = await stood();
    code(origin, "others");
    // GitHub's own update of the branch: a merge commit no clone holds.
    git(origin, "checkout", "--quiet", branch);
    git(origin, "merge", "--quiet", "--no-edit", "main");
    git(origin, "checkout", "--quiet", "main");
    merges("squash");
    expect(pull.head).not.toBe(pull.pushed);
    expect(await count()).toBe(0);
    committed(worktree, "chore: record a reversal", { [`${DIRECTORY}/decisions.md`]: "reversed\n" });
    expect(await count()).toBe(0);
    code(worktree, "two");
    expect(await count()).toBeNull();
    // With no push of Owlery's, as of a pull request a person opened, nothing tells the branch's commits from the merged head's.
    pull.pushed = "";
    expect(await count()).toBeNull();
    // A squash the clone fetched holds none of the branch's commits, and a deleted branch brings no head.
    git(origin, "update-ref", "refs/keep/head", pull.head);
    git(origin, "branch", "--quiet", "-D", branch);
    fetch();
    expect(await count()).toBeNull();
    git(repo, "fetch", "--quiet", "origin", "refs/keep/head");
    expect(await count()).toBe(1);
  });

  it("counts none of what Owlery pushed where GitHub rewrote the branch before the merge, and counts what a push sent once it had merged", async () => {
    const { origin, worktree, branch, pull, merges, count, fetch } = await stood();
    code(origin, "others");
    // GitHub's update of the branch by a rebase writes other commits than the worktree's.
    git(origin, "checkout", "--quiet", branch);
    git(origin, "rebase", "--quiet", "main");
    git(origin, "checkout", "--quiet", "main");
    merges("squash");
    fetch();
    expect(await count()).toBe(0);
    pull.head = pull.pushed;
    code(worktree, "two");
    pull.pushed = commitOf(worktree, "HEAD");
    expect(await count()).toBe(1);
  });

  it("counts the same after the branch was deleted on GitHub, and in a clone that is shallow, before and after the branch took the base in", async () => {
    const { base, origin, worktree, branch, baseCommit, merges, fetch, count, pull } = await stood();
    code(origin, "others");
    const shallow = join(base, "shallow");
    git(base, "clone", "--quiet", "--depth", "1", "--no-single-branch", `file://${origin}`, shallow);
    merges("squash");
    code(worktree, "two");
    git(origin, "branch", "--quiet", "-D", branch);
    fetch();
    expect(await count()).toBe(1);
    git(shallow, "checkout", "--quiet", "-b", branch, pull.head);
    const cut = commitOf(shallow, "HEAD");
    const shallowCount = async (): Promise<number | null> => {
      const head = commitOf(shallow, "HEAD");
      return sinceMerge(shallow, { baseCommit: cut, head, directory: DIRECTORY, ...(await baseStands(shallow, "origin/main", head)) }, pull);
    };
    expect(git(shallow, "rev-list", "--count", "HEAD").trim()).toBe("1");
    expect(baseCommit).not.toBe(cut);
    code(shallow, "two");
    expect(await shallowCount()).toBe(1);
    git(shallow, "fetch", "--quiet", "--unshallow", "origin");
    git(shallow, "merge", "--quiet", "--no-edit", "origin/main");
    expect(await shallowCount()).toBe(1);
  });

  it("starts no git at the merged head and where the base holds the head, three processes otherwise, one more where no remote's address names the repository, and one more where the last push is another commit than the merged head", async () => {
    const { repo, worktree, pull, merges, at, fetch } = await stood();
    const started = async (asked: SinceMergeAt): Promise<string[]> => (await traced(async () => void (await sinceMerge(repo, asked, pull)))).map((args) => args[0]!).sort();
    merges("squash");
    fetch();
    const merged = await at();
    expect(await started(merged)).toEqual([]);
    code(worktree, "two");
    const past = await at();
    expect(await started({ ...past, distance: { ahead: 0, behind: 1 } })).toEqual([]);
    expect(await started(past)).toEqual(["cat-file", "config", "for-each-ref", "log"]);
    pull.pushed = past.head;
    expect(await started(past)).toEqual(["cat-file", "config", "for-each-ref", "log", "merge-base"]);
    git(repo, "remote", "set-url", "origin", "https://github.com/owner/project.git");
    expect(await started(past)).toEqual(["cat-file", "config", "log", "merge-base"]);
  });

  it("throws where git cannot give the commits", async () => {
    const { repo, worktree, pull, at } = await stood();
    code(worktree, "two");
    await expect(sinceMerge(repo, { ...(await at()), baseCommit: "a".repeat(40) }, pull)).rejects.toThrow();
  });
});

describe("the daemon's reading of it", () => {
  /** A subject at a clock the case moves, and a held work item with the pull request given, past which its branch holds one commit. */
  async function subject() {
    const made = await stood();
    made.merges("squash");
    made.fetch();
    code(made.worktree, "two");
    const clock = { now: 1_000 };
    const pullRequest = { number: 7, state: "merged", ...made.pull };
    const item = { id: 1, archivedAt: null, pullRequest } as unknown as Held["item"];
    const held = { repository: { folder: made.repo }, item } as unknown as Held;
    const read = new SinceMergeSubject(() => clock.now);
    return { ...made, clock, item, held, read, ask: await made.at() };
  }

  it("is read once while nothing it is read by moved, and again where the head, the base, the directory or the pull request is another", async () => {
    const { read, held, ask, item, worktree, at, baseCommit } = await subject();
    const first = await read.read(held, ask, null);
    expect(read.of(item, first)).toEqual({ commits: 1 });
    expect(await traced(async () => expect(await read.read(held, ask, first)).toBe(first))).toEqual([]);
    // A head that tells no directory is read as a daemon that starts reads it, and another directory is read by.
    const none = await read.read(held, { ...ask, directory: null }, first);
    expect([none === first, none]).toEqual([false, await read.read(held, { ...ask, directory: null }, null)]);
    expect(read.of(item, await read.read(held, { ...ask, directory: "src" }, first))).toBeNull();
    expect(await read.read(held, { ...ask, base: baseCommit }, first)).not.toBe(first);
    code(worktree, "three");
    const second = await read.read(held, await at(), first);
    expect(read.of(item, second)).toEqual({ commits: 2 });
    item.pullRequest = { ...item.pullRequest!, head: ask.head, pushed: ask.head };
    // Until it is read again, the reading of the other pull request says nothing of this one.
    expect(read.of(item, second)).toBeNull();
    expect(read.of(item, await read.read(held, await at(), second))).toEqual({ commits: 1 });
  });

  it("asks again for a count the clone could not give only once a minute, and gives it once the clone holds the merged head (S12)", async () => {
    const { read, held, ask, item, clock, origin, repo, branch } = await subject();
    git(origin, "checkout", "--quiet", branch);
    const updated = code(origin, "on-github");
    item.pullRequest = { ...item.pullRequest!, head: updated };
    const unknown = await read.read(held, ask, null);
    expect(read.of(item, unknown)).toEqual({ commits: null });
    git(repo, "fetch", "--quiet", "origin");
    clock.now += UNKNOWN_REST_MS - 1;
    expect(await read.read(held, ask, unknown)).toBe(unknown);
    clock.now += 1;
    expect(read.of(item, await read.read(held, ask, unknown))).toEqual({ commits: 1 });
  });

  it("keeps what was last read where git fails, says why once while it stays, and once more after a read that succeeded (S15)", async () => {
    const { read, held, ask } = await subject();
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const kept = await read.read(held, ask, null);
    const failing = { ...ask, baseCommit: "a".repeat(40), head: ask.baseCommit };
    expect(await read.read(held, failing, kept)).toBe(kept);
    expect(await read.read(held, failing, kept)).toBe(kept);
    expect(said.mock.calls).toEqual([[expect.stringMatching(/^the commits since the merge of work item 1 were not read: /u)]]);
    await read.read(held, { ...ask, directory: "src" }, kept);
    await read.read(held, failing, kept);
    expect(said).toHaveBeenCalledTimes(2);
    // A work item the daemon let go of holds no word of an earlier failure.
    read.drop(1);
    await read.read(held, failing, kept);
    expect(said).toHaveBeenCalledTimes(3);
  });

  it("gives nothing for a pull request that did not merge, a count of none and an archived work item (S9, S10)", async () => {
    const { read, held, ask, item } = await subject();
    const reading = (await read.read(held, ask, null))!;
    expect(read.of(item, { ...reading, commits: 0 })).toBeNull();
    expect([read.of(item, null), read.of(item, undefined)]).toEqual([null, null]);
    expect(read.of({ ...item, archivedAt: 5 }, reading)).toBeNull();
    item.pullRequest = { ...item.pullRequest!, state: "open" };
    expect([await read.read(held, ask, reading), read.of(item, reading)]).toEqual([null, null]);
    item.pullRequest = null;
    expect([await read.read(held, ask, reading), read.of(item, reading)]).toEqual([null, null]);
  });
});
