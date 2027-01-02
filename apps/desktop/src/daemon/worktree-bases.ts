// The bases a work item starts from: the ref a base's name is read as, and
// the fetch of a remote's branch, one at a time by `fetchBase` or through
// the daemon's keeper of fetches, `BaseFetches`.
import { spawn } from "node:child_process";
import { BASE_FETCH_MS, type BaseFetch } from "../shared/protocol-repository";
import { type GitStart, gitStart } from "./git-hooks";
import { begins } from "./under-way";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/**
 * The ref a base's name is read as: the local branch of that name where one
 * exists, and the remote's branch of that name otherwise. Null where the name
 * is neither, a remote's `HEAD` entry and a local branch that names another
 * ref among them, and where the repository is gone. Git is given the name
 * only inside a full ref.
 */
export async function baseRef(repo: string, base: string): Promise<string | null> {
  try {
    return baseRefIn(refLines(await git(repo, ["for-each-ref", "--format=%(refname) %(symref)", ...basePatterns(base)], BRANCH_OUTPUT_BYTES)), base);
  } catch {
    return null;
  }
}

/** What `for-each-ref` prints of each ref before any count: its name, the ref it names or nothing, and its commit. */
export const REF_FIELDS = "%(refname) %(symref) %(objectname)";

/** One ref as `REF_FIELDS`, or its first fields alone, printed it, with the numbers of the `ahead-behind` atoms that follow them, in their order. */
export interface RefLine {
  ref: string;
  symref: string;
  commit: string;
  counts: number[];
}

/** The lines `for-each-ref` printed with `REF_FIELDS`, or its first fields, and any atoms after them, one ref each. */
export function refLines(output: string): RefLine[] {
  return output
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => {
      const [ref = "", symref = "", commit = "", ...counts] = line.split(" ");
      return { ref, symref, commit, counts: counts.map(Number) };
    });
}

/** The patterns that list the refs a base's name can be read as: its local branch, then its remote's branch. A pattern also matches the refs under it, as `feat` matches `feat/login`, so a reader of what they list compares each line's ref whole. */
export function basePatterns(base: string): [local: string, remote: string] {
  return [`refs/heads/${base}`, `refs/remotes/${base}`];
}

/**
 * The ref a base's name is read as among the refs listed, by `baseRef`'s
 * rule: the local branch of that name where one is listed, and the remote's
 * branch of that name otherwise. A ref that names another ref, as a remote's
 * `HEAD` does, is neither, and null is given where no line is either.
 */
export function baseRefIn(lines: readonly RefLine[], base: string): string | null {
  const [local, remote] = basePatterns(base);
  const stands = (name: string): boolean => lines.some(({ ref, symref }) => ref === name && symref === "");
  if (stands(local)) return local;
  return stands(remote) ? remote : null;
}

/**
 * The commit of each copy the clone holds of the base branch of the name,
 * each commit once: the local branch, then the remote's branch it follows,
 * whatever that one is called there; and, where no local branch of the name
 * stands, the ref `baseRef` reads the name as, and every remote's branch of
 * it. A local branch nobody pulled is behind the remote's, so a reader that
 * asks whether the base has a thing at all asks each of them. The clone's own
 * refs are read alone, and nothing is fetched. A followed branch the clone
 * holds no ref of any more, as after a fetch that prunes, is no copy.
 *
 * The followed branch is read from the list and not as `<base>@{upstream}`,
 * at which `git cat-file --batch-check` ends and answers no later name.
 */
export async function baseCopies(repo: string, base: string): Promise<string[]> {
  const [local, remote] = basePatterns(base);
  const listed = async (...patterns: string[]): Promise<{ ref: string; commit: string; follows: string }[]> =>
    (await git(repo, ["for-each-ref", "--format=%(refname) %(objectname) %(upstream)", ...patterns], BRANCH_OUTPUT_BYTES))
      .split("\n")
      .filter((line) => line !== "")
      .map((line) => {
        const [ref = "", commit = "", follows = ""] = line.split(" ");
        return { ref, commit, follows };
      });
  const refs = await listed(local, remote, `refs/remotes/*/${base}`);
  const own = refs.find(({ ref }) => ref === local);
  // A pattern also lists the refs under it, as those of a remote that is called as the base is.
  const named = (ref: string): boolean => ref === remote || /^refs\/remotes\/[^/]+\/(.+)$/su.exec(ref)?.[1] === base;
  if (own === undefined) return [...new Set(refs.filter(({ ref }) => named(ref)).map(({ commit }) => commit))];
  if (!own.follows.startsWith("refs/remotes/")) return [own.commit];
  // A branch that is called otherwise on the remote is not on the list yet.
  const followed = refs.find(({ ref }) => ref === own.follows) ?? (await listed(own.follows)).find(({ ref }) => ref === own.follows);
  return [...new Set([own.commit, ...(followed === undefined ? [] : [followed.commit])])];
}

/** How long, in milliseconds, the result of a fetch of a remote's branch serves a creation from that branch, where the keeper of the fetches is given no other time. */
export const BASE_FRESH_MS = 60_000;

/** How much of what a fetch printed is kept, of which the first line is said. */
const FETCH_PRINTED_CHARS = 64 * 1024;

/** How long, in milliseconds, a fetch waits after git has exited for the pipe to deliver what git printed, where the pipe has not closed by then. */
const FETCH_PRINTED_GRACE_MS = 300;

/**
 * Asks one remote for one branch and writes the one ref the clone keeps that
 * branch under, `refs/remotes/<remote>/<branch>`: no tag, no `FETCH_HEAD`, no
 * submodule, and no other ref whatever refspecs the remote's configuration
 * holds, since `--refmap=` leaves the one refspec given here. Git runs with
 * `GIT_TERMINAL_PROMPT=0`, so it asks nothing on a terminal. It gives null
 * where git exited with 0, and otherwise why the ref is as it was: the first
 * line git printed that is not empty, or that the remote did not answer where
 * `waitMs` passed first, or that the fetch was ended where `ended` fired
 * first.
 *
 * Git is started as the leader of a process group of its own, and a fetch
 * that is given up is ended by a signal to that group, so the transport git
 * started for it, such as an `ssh`, ends with it. A limit on git's process
 * alone would leave that one running.
 *
 * A fetch is over once git has exited, whether or not the pipe git printed to
 * has closed. A process git's transport left behind, such as the background
 * process an `ssh` keeps for a shared connection, can hold that pipe open for
 * as long as it runs, in a session of its own that no signal to git's group
 * reaches. So the result is read from git's exit code, `FETCH_PRINTED_GRACE_MS`
 * after the exit where the pipe is still open then, and a fetch whose git has
 * exited is not given up and its group is not signalled.
 */
async function askRemote(repo: string, remote: string, branch: string, waitMs: number, ended?: AbortSignal): Promise<string | null> {
  const began = Date.now();
  let start: GitStart = { cwd: repo, first: [], env: process.env };
  try {
    start = await gitStart(repo, { ...process.env, GIT_TERMINAL_PROMPT: "0" }, { limitMs: waitMs, ended });
  } catch (error) {
    if (ended?.aborted !== true) return (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";
  }
  return new Promise((resolve) => {
    if (ended?.aborted) {
      resolve(`the fetch from ${remote} was ended`);
      return;
    }
    const args = ["fetch", "--quiet", "--no-tags", "--no-recurse-submodules", "--no-auto-maintenance", "--no-write-fetch-head", "--refmap=", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`];
    const child = spawn("git", [...start.first, ...args], { cwd: start.cwd, detached: true, stdio: ["ignore", "ignore", "pipe"], env: start.env });
    let printed = "";
    let givenUp: string | null = null;
    let exited = false;
    let grace: NodeJS.Timeout | undefined;
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (text: string) => {
      if (printed.length < FETCH_PRINTED_CHARS) printed += text;
    });
    const signal = (name: NodeJS.Signals): void => {
      // Once git has exited its group may be gone, and the group's id may name another's processes.
      if (exited || child.pid === undefined) return;
      try {
        // The negative id names the group git leads.
        process.kill(-child.pid, name);
      } catch {
        // The group is gone already.
      }
    };
    const giveUp = (why: string): void => {
      if (exited || givenUp !== null || child.pid === undefined) return;
      givenUp = why;
      signal("SIGTERM");
    };
    // The daemon's close ends the fetches as it begins (`BaseFetches.close`), and the stop's bound kills one that outlives that.
    const over = begins({ name: "git fetch", deletes: () => false, end: null, kill: () => signal("SIGKILL") });
    const timer = setTimeout(() => giveUp(`${remote} did not answer in ${String(waitMs / 1000)} seconds`), Math.max(0, waitMs - (Date.now() - began)));
    const onEnded = (): void => giveUp(`the fetch from ${remote} was ended`);
    ended?.addEventListener("abort", onEnded, { once: true });
    const settle = (failure: string | null): void => {
      clearTimeout(timer);
      clearTimeout(grace);
      over();
      ended?.removeEventListener("abort", onEnded);
      resolve(failure);
    };
    /** Ends a fetch that was not given up, by git's exit code and what git printed. */
    const settleExit = (code: number | null): void => {
      const line = printed.split("\n").find((text) => text.trim() !== "");
      settle(code === 0 ? null : (line?.trim() ?? `git fetch ended with ${String(code)}`));
    };
    child.on("error", (error) => settle(error.message));
    // A fetch is over once git has exited, since what git started may hold the pipe open after it. One given up ends at
    // the exit. One that was not ends when the pipe closes, which is when all git printed has arrived, or after the
    // grace where the pipe is still open then.
    child.on("exit", (code) => {
      exited = true;
      if (givenUp !== null) settle(givenUp);
      else grace = setTimeout(() => settleExit(code), FETCH_PRINTED_GRACE_MS);
    });
    child.on("close", (code) => {
      if (givenUp === null) settleExit(code);
    });
  });
}

/**
 * The remote a remote's branch belongs to, and the branch's name there: the
 * remote is the one of `git remote` whose name, followed by a slash, opens
 * the base's name, the longest such name where several do. Null where no
 * remote's name opens it.
 */
export async function remoteOf(repo: string, base: string): Promise<{ remote: string; branch: string } | null> {
  const names = await git(repo, ["remote"]).then((printed) => printed.split("\n"), () => []);
  const remote = names.filter((name) => name !== "" && base.startsWith(`${name}/`)).sort((a, b) => b.length - a.length)[0];
  return remote === undefined ? null : { remote, branch: base.slice(remote.length + 1) };
}

/** When the clone's ref last moved, in milliseconds, as the newest entry of its reflog says, or null where the reflog holds none. */
async function lastMoved(repo: string, ref: string): Promise<number | null> {
  const entry = await git(repo, ["log", "-g", "-1", "--date=unix", "--format=%gd", ref]).catch(() => "");
  const seconds = /@\{(\d+)\}\s*$/.exec(entry)?.[1];
  return seconds === undefined ? null : Number(seconds) * 1000;
}

export const noBase = (repo: string, base: string): Error => new Error(`${repo} has no branch ${base} to start a work item from`);

/** The fetch of a base that `baseRef` read as `ref`, as `fetchBase` states it. */
export async function fetchRef(repo: string, base: string, ref: string, options: { waitMs?: number; ended?: AbortSignal }): Promise<BaseFetch> {
  const commit = async (): Promise<string> => (await git(repo, ["rev-parse", "--verify", ref])).trim();
  // A local branch is read where it stands, and no command that asks a remote runs for it.
  if (ref === `refs/heads/${base}`) return { base, commit: await commit(), fetch: "none", failure: null, since: null };
  const from = await remoteOf(repo, base);
  const failure = from === null ? `the clone has no remote for ${base}` : await askRemote(repo, from.remote, from.branch, options.waitMs ?? BASE_FETCH_MS, options.ended);
  if (failure === null) return { base, commit: await commit(), fetch: "fetched", failure: null, since: null };
  return { base, commit: await commit(), fetch: "kept", failure, since: await lastMoved(repo, ref) };
}

/**
 * Fetches a base of the repository, read as `baseRef` reads it, and gives
 * what `BaseFetch` states. A remote's branch is asked of its remote, as
 * `askRemote` and `remoteOf` state, for `waitMs` at most, `BASE_FETCH_MS`
 * where none is given, and until `ended` fires. A fetch that fails, one given
 * up among them, leaves the clone's ref as it was and is no error: the result
 * is `kept`. A local branch asks no remote. A base that is none of the
 * repository's is refused.
 */
export async function fetchBase(repo: string, base: string, options: { waitMs?: number; ended?: AbortSignal } = {}): Promise<BaseFetch> {
  const ref = await baseRef(repo, base);
  if (ref === null) throw noBase(repo, base);
  return fetchRef(repo, base, ref, options);
}

/**
 * The daemon's fetches of bases, by the repository and the ref: the ones
 * under way, and each branch's last result with the time it ended at, read
 * from `now`. `waitMs` bounds each fetch, as in `fetchBase`, and `freshMs`,
 * `BASE_FRESH_MS` where none is given, is how long a result serves a creation.
 * `fetched` is told the repository of each fetch that ended, whatever it gave,
 * as the keeper of ready worktrees reads it (`ready-worktree.ts#ReadyKeeper.refresh`).
 */
export class BaseFetches {
  private readonly underWay = new Map<string, Promise<BaseFetch>>();
  private readonly last = new Map<string, { result: BaseFetch; at: number }>();
  private readonly closing = new AbortController();
  // Every call of `fetch` that has not ended, a read of the ref before its fetch among them, which the close waits for.
  private readonly asked = new Set<Promise<BaseFetch>>();

  constructor(private readonly options: { waitMs?: number; freshMs?: number; now?: () => number; fetched?: (repo: string) => void } = {}) {}

  /**
   * The fetch of a base, as `fetchBase` gives it. It joins a fetch of the same
   * branch that is under way and starts no second one. With `reuse`, which a
   * creation asks with, it gives the result of a fetch of that branch that
   * ended less than `freshMs` ago and asks the remote otherwise. Without it,
   * it asks the remote whatever ended before. A fetch asked for after the
   * keeper closed runs no git, and is refused.
   */
  fetch(repo: string, base: string, { reuse }: { reuse: boolean }): Promise<BaseFetch> {
    if (this.closing.signal.aborted) return Promise.reject(new Error(`the daemon closed, so ${base} is not fetched`));
    const asking = this.fetchOf(repo, base, reuse);
    this.asked.add(asking);
    const done = (): void => void this.asked.delete(asking);
    asking.then(done, done);
    return asking;
  }

  /** The fetch of a base, as `fetch` states it, with no account of the calls under way. */
  private async fetchOf(repo: string, base: string, reuse: boolean): Promise<BaseFetch> {
    const ref = await baseRef(repo, base);
    if (ref === null) throw noBase(repo, base);
    const key = `${repo}\n${ref}`;
    const joined = this.underWay.get(key);
    if (joined !== undefined) return joined;
    const now = this.options.now ?? Date.now;
    const last = this.last.get(key);
    if (reuse && last !== undefined && now() - last.at < (this.options.freshMs ?? BASE_FRESH_MS)) return last.result;
    const fetching = fetchRef(repo, base, ref, { waitMs: this.options.waitMs, ended: this.closing.signal })
      .then((result) => {
        this.last.set(key, { result, at: now() });
        this.options.fetched?.(repo);
        return result;
      })
      .finally(() => this.underWay.delete(key));
    this.underWay.set(key, fetching);
    return fetching;
  }

  /** Ends every fetch under way, as a fetch given up is ended, and refuses every fetch asked for afterwards before it runs git, and resolves once every fetch asked for before has ended: its git has exited, and so have the reads of the ref around it. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all([...this.asked].map((asking) => asking.catch(() => undefined)));
  }
}
