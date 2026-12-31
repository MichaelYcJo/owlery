// layer: process
// The fetch of a work item's base (`src/daemon/worktree-bases.ts`): what a
// fetch moves and keeps, how it ends a remote that does not answer, and
// the keeper that reuses and ends fetches. Each case runs git in a
// temporary clone whose remote is a folder of the machine.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BaseFetches, fetchBase } from "../src/daemon/worktree-bases";
import { killUnderWay } from "../src/daemon/under-way";
import { createWorktree } from "../src/daemon/worktrees";
import { commitFile, git, lingeringOrigin, runs, unansweringOrigin } from "./repositories";
import { standIn } from "./stand-ins";
import { recordReading } from "./recorded-times";
import { pause, until } from "./waits";
import { cleanups, clone, commitOf } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/**
 * Puts a `git` before the real one on the path until the case ends, which
 * writes its process id before it becomes the real `git fetch`. `exited`
 * says whether the fetch has begun and its process id names no process.
 */
function notedFetch(base: string): { exited: () => boolean } {
  const bin = join(base, "noted-bin");
  const noted = join(base, "fetch-pid.txt");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(join(bin, "git"), `if [ "$1" = fetch ]; then echo $$ > '${noted}.part'; mv '${noted}.part' '${noted}'; fi\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => {
    process.env.PATH = path;
  });
  return { exited: () => existsSync(noted) && !runs(Number(readFileSync(noted, "utf8"))) };
}

describe("the fetch of a base", () => {
  /** The repository's refs under a pattern, each with its commit, by the ref's name. */
  function refs(repo: string, ...patterns: string[]): Record<string, string> {
    return Object.fromEntries(
      git(repo, "for-each-ref", "--format=%(refname) %(objectname)", ...patterns)
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => line.split(" ") as [string, string]),
    );
  }

  /** Waits until no process of these ids runs. */
  const ended = (pids: number[]): Promise<true> => until(() => (pids.some(runs) ? undefined : true), "the end of the stand-in's processes", { read: () => pids.filter(runs) });

  it("starts a work item from a remote's branch at the commit the remote holds, where the clone did not fetch it, for a base sent and for the default base", async () => {
    const { origin, repo, root } = clone();
    const held = commitOf(repo, "refs/remotes/origin/main");
    const moved = commitFile(origin, "moved.txt");
    expect(moved).not.toBe(held);
    const sent = await createWorktree({ folder: repo, title: "Sent", root, base: "origin/main" });
    expect([sent.baseBranch, sent.baseCommit]).toEqual(["origin/main", moved]);
    expect(commitOf(repo, "refs/remotes/origin/main")).toBe(moved);
    expect(commitOf(sent.worktree, "HEAD")).toBe(moved);
    const again = commitFile(origin, "again.txt");
    const unsent = await createWorktree({ folder: repo, title: "Unsent", root });
    expect([unsent.baseBranch, unsent.baseCommit]).toEqual(["origin/main", again]);
    expect(commitOf(repo, "refs/remotes/origin/main")).toBe(again);
  });

  it("asks no remote for a local base, a local branch that bears a remote branch's name among them", async () => {
    const { origin, repo, root } = clone();
    git(origin, "branch", "--quiet", "shadow");
    git(repo, "fetch", "--quiet", "origin");
    const local = commitFile(repo, "local.txt");
    // A local branch whose name reads as the remote's `shadow`, one commit off it.
    git(repo, "branch", "--quiet", "origin/shadow");
    commitFile(origin, "main-moved.txt");
    git(origin, "checkout", "--quiet", "shadow");
    commitFile(origin, "shadow-moved.txt");
    const before = refs(repo, "refs/remotes");
    expect(await fetchBase(repo, "main")).toEqual({ base: "main", commit: local, fetch: "none", failure: null, since: null });
    expect(await fetchBase(repo, "origin/shadow")).toEqual({ base: "origin/shadow", commit: local, fetch: "none", failure: null, since: null });
    const fromMain = await createWorktree({ folder: repo, title: "From main", root, base: "main" });
    expect([fromMain.baseBranch, fromMain.baseCommit]).toEqual(["main", local]);
    const fromShadow = await createWorktree({ folder: repo, title: "From shadow", root, base: "origin/shadow" });
    expect([fromShadow.baseBranch, fromShadow.baseCommit]).toEqual(["origin/shadow", local]);
    expect(refs(repo, "refs/remotes")).toEqual(before);
  });

  it("moves the one ref of the remote's branch and nothing else: no local branch, no other branch, no other remote, no tag, no FETCH_HEAD and nothing of the checkout", async () => {
    const { base, origin, repo, root } = clone();
    const second = join(base, "second");
    git(base, "clone", "--quiet", origin, second);
    git(second, "config", "user.name", "Owlery Test");
    git(second, "config", "user.email", "test@owlery.invalid");
    git(second, "config", "commit.gpgsign", "false");
    git(origin, "branch", "--quiet", "side");
    git(repo, "remote", "add", "second", second);
    git(repo, "fetch", "--quiet", "--all");
    git(repo, "branch", "--quiet", "--no-track", "side", "origin/side");
    // Everything a wider fetch would bring: the remote's `main` and `side` each moved, a tag stands on the new commit, a branch appeared, and the second remote moved.
    const moved = commitFile(origin, "moved.txt");
    git(origin, "tag", "v1");
    git(origin, "branch", "--quiet", "appeared");
    git(origin, "checkout", "--quiet", "side");
    commitFile(origin, "side-moved.txt");
    commitFile(second, "second-moved.txt");
    // A refspec that writes the remote's branches over the local ones, which a fetch by the remote's configuration would follow.
    git(repo, "config", "--add", "remote.origin.fetch", "+refs/heads/*:refs/heads/*");
    writeFileSync(join(repo, "README.md"), "changed in the checkout\n");
    rmSync(join(repo, ".git", "FETCH_HEAD"));
    const before = { refs: refs(repo), head: git(repo, "symbolic-ref", "HEAD"), status: git(repo, "status", "--porcelain") };
    expect(before.status).not.toBe("");
    const made = await createWorktree({ folder: repo, title: "Narrow", root, base: "origin/main" });
    expect(made.baseCommit).toBe(moved);
    const after = refs(repo);
    const changed = [...new Set([...Object.keys(before.refs), ...Object.keys(after)])].filter((ref) => before.refs[ref] !== after[ref]).sort();
    expect(changed).toEqual(["refs/remotes/origin/HEAD", "refs/remotes/origin/main"]);
    expect(after["refs/remotes/origin/main"]).toBe(moved);
    expect(git(repo, "symbolic-ref", "HEAD")).toBe(before.head);
    expect(git(repo, "status", "--porcelain")).toBe(before.status);
    expect(existsSync(join(repo, ".git", "FETCH_HEAD"))).toBe(false);
  });

  it("reads the remote of a base as the longest remote's name that opens it", async () => {
    const { base, origin, repo } = clone();
    const team = join(base, "team");
    git(base, "clone", "--quiet", origin, team);
    git(team, "config", "user.name", "Owlery Test");
    git(team, "config", "user.email", "test@owlery.invalid");
    git(team, "config", "commit.gpgsign", "false");
    const held = commitOf(repo, "refs/remotes/origin/main");
    const moved = commitFile(team, "team.txt");
    // A remote whose name opens with another remote's, as the clone's configuration holds one, and its branch as an earlier fetch left it.
    git(repo, "config", "remote.origin/team.url", team);
    git(repo, "config", "remote.origin/team.fetch", "+refs/heads/*:refs/remotes/origin/team/*");
    git(repo, "update-ref", "refs/remotes/origin/team/main", held);
    expect(await fetchBase(repo, "origin/team/main")).toEqual({ base: "origin/team/main", commit: moved, fetch: "fetched", failure: null, since: null });
    expect(commitOf(repo, "refs/remotes/origin/main")).toBe(held);
  });

  it("keeps the clone's commit where the remote cannot be reached, says git's first line and since when the clone has held it, and a creation is still cut there", async () => {
    const { origin, repo, root } = clone();
    const began = Math.floor(Date.now() / 1000) * 1000;
    const moved = commitFile(origin, "moved.txt");
    expect(await fetchBase(repo, "origin/main")).toEqual({ base: "origin/main", commit: moved, fetch: "fetched", failure: null, since: null });
    renameSync(origin, `${origin}-away`);
    const kept = await fetchBase(repo, "origin/main");
    expect(kept).toEqual({ base: "origin/main", commit: moved, fetch: "kept", failure: `fatal: '${origin}' does not appear to be a git repository`, since: kept.since });
    expect(kept.since).toBeGreaterThanOrEqual(began);
    expect(kept.since).toBeLessThanOrEqual(Date.now());
    const made = await createWorktree({ folder: repo, title: "Kept", root, base: "origin/main" });
    expect([made.baseBranch, made.baseCommit]).toEqual(["origin/main", moved]);
  });

  it("gives no time where the clone's ref never moved, and keeps the commit of a branch the remote deleted and of one whose remote the clone does not have", async () => {
    const { origin, repo } = clone();
    const held = commitOf(repo, "refs/remotes/origin/main");
    git(origin, "branch", "--quiet", "gone");
    git(repo, "fetch", "--quiet", "origin");
    git(origin, "branch", "--quiet", "-D", "gone");
    expect(await fetchBase(repo, "origin/gone")).toMatchObject({ commit: held, fetch: "kept", failure: "fatal: couldn't find remote ref refs/heads/gone" });
    git(repo, "update-ref", "refs/remotes/ghost/main", held);
    expect(await fetchBase(repo, "ghost/main")).toMatchObject({ base: "ghost/main", commit: held, fetch: "kept", failure: "the clone has no remote for ghost/main" });
    renameSync(origin, `${origin}-away`);
    expect(await fetchBase(repo, "origin/main")).toMatchObject({ commit: held, fetch: "kept", since: null });
    await expect(fetchBase(repo, "origin/never")).rejects.toThrow(`${repo} has no branch origin/never to start a work item from`);
  });

  it("runs the fetch with GIT_TERMINAL_PROMPT=0, so git asks nothing on a terminal", async () => {
    const { base, origin, repo } = clone();
    const moved = commitFile(origin, "moved.txt");
    // A `git` before the real one on the path, which notes the variable a fetch runs with and runs the real one.
    const bin = join(base, "bin");
    const noted = join(base, "prompt.txt");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `[ "$1" = fetch ] && echo "prompt=$GIT_TERMINAL_PROMPT" > '${noted}'\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
    expect(await fetchBase(repo, "origin/main")).toMatchObject({ commit: moved, fetch: "fetched" });
    expect(readFileSync(noted, "utf8")).toBe("prompt=0\n");
  });

  it("gives up a remote that does not answer within the wait, and ends the process git started for it and leaves no lock", async () => {
    const made = clone();
    const held = commitOf(made.repo, "refs/remotes/origin/main");
    const standIn = unansweringOrigin(made);
    cleanups.push(standIn.stop);
    // The wait starts when git starts, and under load git may not have started its transport when the wait passes:
    // the fetch is then given up as before and the stand-in records no start (issue #202). The fetch runs again with
    // a wait three times as long, so the stand-in's end is asserted in the attempt where git started it.
    for (const waitMs of [2000, 6000, 18_000]) {
      // A fetch that went on to the transport's own end, after its sleep of a minute, is cut at the layer's case limit before it answers.
      const began = Date.now();
      expect(await fetchBase(made.repo, "origin/main", { waitMs })).toEqual({ base: "origin/main", commit: held, fetch: "kept", failure: `origin did not answer in ${String(waitMs / 1000)} seconds`, since: null });
      const took = Date.now() - began;
      recordReading(`the milliseconds fetchBase took to give up a remote that does not answer within ${String(waitMs)} ms`, took);
      // The fetch gives up at its wait, and not later: a wait that ran its length twice would still end before the transport's sleep and the case's limit.
      expect(took).toBeLessThan(2 * waitMs);
      const locks = (readdirSync(join(made.repo, ".git"), { recursive: true }) as string[]).filter((file) => file.endsWith(".lock"));
      expect(locks).toEqual([]);
      if (standIn.started().length > 0) break;
    }
    // Where no attempt started the stand-in, this fails: the case has not seen the end it guards.
    expect(standIn.started()).toHaveLength(1);
    await ended(standIn.started());
    // The layer's case limit, `CASE_MS` of `scripts/state-bound.mjs`, is past the three waits.
  });

  it("ends a fetch once git has exited, by git's exit code and with what git printed, where a process git's transport left behind holds git's stderr past the wait", async () => {
    const made = clone();
    const moved = commitFile(made.origin, "moved.txt");
    const standIn = lingeringOrigin(made, made.origin);
    cleanups.push(standIn.stop);
    // A fetch that waited for the pipe, which the process left behind holds for a minute, would be given up at the wait and answer `kept` with the wait's words.
    expect(await fetchBase(made.repo, "origin/main", { waitMs: 5000 })).toEqual({ base: "origin/main", commit: moved, fetch: "fetched", failure: null, since: null });
    // The process left behind still runs, and so still holds the pipe, when the fetch has ended.
    expect(standIn.started()).toHaveLength(1);
    expect(standIn.started().every(runs)).toBe(true);
    renameSync(made.origin, `${made.origin}-away`);
    // So would a fetch whose git exited with an error, and its failure would then be the wait's words and not git's.
    expect(await fetchBase(made.repo, "origin/main", { waitMs: 5000 })).toMatchObject({ commit: moved, fetch: "kept", failure: `fatal: '${made.origin}' does not appear to be a git repository` });
    expect(standIn.started()).toHaveLength(2);
    expect(standIn.started().every(runs)).toBe(true);
  });

  it("signals no process group where a fetch is ended after git has exited, and gives the result of git's exit", async () => {
    const made = clone();
    const moved = commitFile(made.origin, "moved.txt");
    const standIn = lingeringOrigin(made, made.origin);
    cleanups.push(standIn.stop);
    const fetching = notedFetch(made.base);
    const signalled = vi.spyOn(process, "kill");
    cleanups.push(() => signalled.mockRestore());
    const ending = new AbortController();
    const fetched = fetchBase(made.repo, "origin/main", { waitMs: 5000, ended: ending.signal });
    // The process left behind holds the pipe, so the fetch has not ended when its git has exited, and the signal comes between the two.
    await until(() => (fetching.exited() ? true : undefined), "the exit of the fetch's git", { poll: 5 });
    ending.abort();
    expect(await fetched).toEqual({ base: "origin/main", commit: moved, fetch: "fetched", failure: null, since: null });
    expect(signalled.mock.calls.filter(([pid, signal]) => pid < 0 && signal === "SIGTERM")).toEqual([]);
  });

  it("keeps a fetch's result for a creation while it is fresh, fetches again for a creation once it is not, and fetches for whoever asks without reuse, telling its listener the repository of each fetch that ended and of no result it reused", async () => {
    const { origin, repo, root } = clone();
    let clock = 1000;
    const told: string[] = [];
    const fetches = new BaseFetches({ freshMs: 60, now: () => clock, fetched: (folder) => told.push(folder) });
    const first = commitFile(origin, "first.txt");
    expect(await fetches.fetch(repo, "origin/main", { reuse: false })).toMatchObject({ commit: first, fetch: "fetched" });
    const second = commitFile(origin, "second.txt");
    clock += 59;
    // Within the time a result stays fresh a creation is cut where that fetch left the ref.
    expect((await createWorktree({ folder: repo, title: "Fresh", root, base: "origin/main", fetches })).baseCommit).toBe(first);
    clock += 1;
    expect((await createWorktree({ folder: repo, title: "Stale", root, base: "origin/main", fetches })).baseCommit).toBe(second);
    // A request that is not a creation's asks the remote whatever ended before it.
    const third = commitFile(origin, "third.txt");
    expect(await fetches.fetch(repo, "origin/main", { reuse: false })).toMatchObject({ commit: third, fetch: "fetched" });
    expect(await fetches.fetch(repo, "main", { reuse: true })).toMatchObject({ base: "main", fetch: "none" });
    expect(told).toEqual([repo, repo, repo, repo]);
  });

  it("starts one fetch for two who ask for a branch at once, and ends it when the keeper closes", async () => {
    const made = clone();
    const standIn = unansweringOrigin(made);
    cleanups.push(standIn.stop);
    const fetches = new BaseFetches({ waitMs: 30_000 });
    const one = fetches.fetch(made.repo, "origin/main", { reuse: false });
    const two = fetches.fetch(made.repo, "origin/main", { reuse: true });
    await until(() => (standIn.started().length === 0 ? undefined : true), "the fetch's start of the stand-in");
    // A wait that measures time on purpose: a second fetch would have started its own stand-in within it.
    await pause(300, "a second fetch's start");
    expect(standIn.started()).toHaveLength(1);
    fetches.close();
    expect((await one).fetch).toBe("kept");
    expect(await two).toEqual(await one);
    await ended(standIn.started());
  });

  it("is killed at the bound of the daemon's stop, with what git started for it", async () => {
    const made = clone();
    const standIn = unansweringOrigin(made);
    cleanups.push(standIn.stop);
    const fetching = fetchBase(made.repo, "origin/main", { waitMs: 30_000 });
    await until(() => (standIn.started().length === 0 ? undefined : true), "the fetch's start of the stand-in");
    killUnderWay();
    expect(await fetching).toMatchObject({ fetch: "kept", failure: "git fetch ended with null" });
    await ended(standIn.started());
  });

  it("resolves its close once the fetch under way has ended, and refuses a fetch asked for after it with no git run", async () => {
    const made = clone();
    const standIn = unansweringOrigin(made);
    cleanups.push(standIn.stop);
    const fetches = new BaseFetches({ waitMs: 30_000 });
    let fetched: string | undefined;
    const one = fetches.fetch(made.repo, "origin/main", { reuse: false }).then((result) => (fetched = result.fetch));
    await until(() => (standIn.started().length === 0 ? undefined : true), "the fetch's start of the stand-in");
    expect(standIn.started()).toHaveLength(1);
    await fetches.close();
    // The fetch's git has exited and its ref was read again, so the fetch ended before the close resolved.
    expect(fetched).toBe("kept");
    await expect(fetches.fetch(made.repo, "origin/main", { reuse: false })).rejects.toThrow("the daemon closed, so origin/main is not fetched");
    await one;
    expect(standIn.started()).toHaveLength(1);
  });
});
