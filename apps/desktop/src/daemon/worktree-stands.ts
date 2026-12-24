// Where a worktree stands, read with one `git rev-parse` (`standsAt`), why a
// file of it cannot now be committed on a branch, and the commit of Owlery's
// under its bounds (`commitPaths`, `commitRunner`). What is under way in a
// worktree (`underWay`) is read here and by the making of a work item's
// branch.
import { type ChildProcessByStdio, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Readable, Writable } from "node:stream";
import { gitIn } from "./worktree-git";

/** What git keeps in a worktree's git folder while each of these is under way there, with the words a refusal names it by. */
const UNDER_WAY: [marker: string, words: string][] = [
  ["rebase-merge", "a rebase"],
  ["rebase-apply", "a rebase or a `git am`"],
  ["MERGE_HEAD", "a merge"],
  ["CHERRY_PICK_HEAD", "a cherry-pick"],
  ["REVERT_HEAD", "a revert"],
];

/** The words `UNDER_WAY` gives for what is under way in a worktree, or null where nothing is. It throws git's words where git cannot say. */
export async function underWay(worktree: string): Promise<string | null> {
  // Git prints each marker's path in the worktree's own git folder, a line for each, relative to the worktree where it prints a relative one.
  const markers = await gitIn(worktree, ["rev-parse", ...UNDER_WAY.flatMap(([marker]) => ["--git-path", marker])]);
  if (markers.failed || markers.printed.length !== UNDER_WAY.length) throw new Error(markers.said);
  return underOf(worktree, markers.printed);
}

/** The words `UNDER_WAY` gives for the first of its markers whose path git printed stands, or null where none does. */
function underOf(worktree: string, paths: readonly string[]): string | null {
  return UNDER_WAY.find((_, index) => existsSync(resolve(worktree, paths[index] ?? "")))?.[1] ?? null;
}

/** Where a worktree stands, as one `standsAt` reads it. */
export interface Stands {
  /** The commit `HEAD` names, whole. */
  head: string;
  /** The ref `HEAD` names, as `symbolic-ref --quiet HEAD` prints it, or null where `HEAD` is detached. */
  full: string | null;
  /** That ref's short name, as `symbolic-ref --quiet --short HEAD` prints it, or null where `HEAD` is detached. */
  short: string | null;
  /** The words `UNDER_WAY` gives for what is under way in the worktree, or null where nothing is. */
  under: string | null;
  /** The commit the base's name gives, whole, as `commit-reads.ts#commitNamed` gives it, or null where no base was asked. */
  base: string | null;
}

/** A base's name `standsAt` asks git for: a branch's name, which opens with no `-` and holds nothing `rev-parse` reads as a range, a path, a suffix or another name. */
const ASKED_BASE = /^(?!-)(?!.*\.\.)(?!.*@\{)[^\s~^:?*[\\]+$/u;

/**
 * Where a worktree stands, read with one `git rev-parse`: what is under way
 * in it, its head, the ref its `HEAD` names in full and in short, and, where
 * a base's name is given, the commit that name gives. Each field is what the
 * command of today gives in that state: `underWay`'s, `commit-reads.ts#worktreeHead`'s,
 * `symbolic-ref --quiet HEAD`'s and its `--short`'s, and `commit-reads.ts#commitNamed`'s.
 * The short name is git's `--abbrev-ref=loose`, since the strict one prints
 * `heads/<name>` where a remote of that name has a `HEAD`, and
 * `symbolic-ref --short` does not.
 *
 * Null where git fails, which a `HEAD` on a branch with no commit, a base's
 * name that names nothing and a folder that is gone each make it do, and
 * where it prints other lines than those asked. A caller given null asks
 * the commands of today, each for itself, so each refusal keeps its
 * sentence. A base's name `ASKED_BASE` refuses is not asked, and `base` is
 * then null.
 */
export async function standsAt(worktree: string, base?: string): Promise<Stands | null> {
  const asked = base !== undefined && ASKED_BASE.test(base) ? base : null;
  // The base is named before the two flags: git prints each name after them as a ref's name, and nothing for a name with a suffix.
  const read = await gitIn(worktree, ["rev-parse", ...UNDER_WAY.flatMap(([marker]) => ["--git-path", marker]), "HEAD^{commit}", ...(asked === null ? [] : [`${asked}^{commit}`]), "--symbolic-full-name", "HEAD", "--abbrev-ref=loose", "HEAD"]);
  if (read.failed || read.printed.length !== UNDER_WAY.length + (asked === null ? 3 : 4)) return null;
  const [head = "", ...names] = read.printed.slice(UNDER_WAY.length);
  const commit = asked === null ? null : (names.shift() ?? null);
  // A detached HEAD prints `HEAD` for both names.
  const [full = null, short = null] = names.map((name) => (name === "HEAD" ? null : name));
  return { head, full, short, under: underOf(worktree, read.printed), base: commit };
}

/** How long, in milliseconds, the `git add` and the `git commit` of one commit of Owlery's may run together before the one under way is ended. */
export const COMMIT_LIMIT_MS = 5 * 60_000;

/** How long, in milliseconds, after the SIGTERM that ends a commit's git its group is sent SIGKILL, where git has not exited by then or the pipe it printed to is still open. */
export const COMMIT_END_GRACE_MS = 2000;

/** How much of what a commit's git printed is kept. */
const COMMIT_PRINTED_CHARS = 64 * 1024;

/** The bounds of one commit: how long its commands may run together, `COMMIT_LIMIT_MS` where none is given, and a signal that ends it; and the environment its git runs with, the daemon's own where none is given. */
export interface CommitBounds {
  limitMs?: number;
  ended?: AbortSignal;
  /** The environment of each git the runner starts. A person's own commit from the view runs with the `PATH` of their login shell (`hand-commit.ts`), and every commit of Owlery's with the daemon's environment. */
  env?: Record<string, string>;
}

/** What one git run under a commit's bounds gave: its exit code, null where a signal ended it or it was not started; what it printed; and why it was ended, or null where it was not. */
export interface BoundedGit {
  code: number | null;
  said: string;
  ended: string | null;
}

/**
 * A runner of the git commands of one commit under its bounds, which
 * starts each git in the folder given and gives what `BoundedGit` states.
 * The limit is counted from the call that makes the runner, so the commands
 * it runs share it.
 *
 * Each git is started as the leader of a process group of its own, with no
 * input but the text `input` where one is given, so what the repository runs for it, a hook, a clean filter or a
 * signer, is in that group and reads the end of its input at once. Where the
 * limit passes or `ended` fires while git runs, the group is sent SIGTERM,
 * and `COMMIT_END_GRACE_MS` later SIGKILL where git has not exited or the
 * pipe git printed to is still open. The first signal is never SIGKILL,
 * since a git killed by it in the middle of a commit leaves `index.lock`,
 * and every later git that writes the index fails until a person removes
 * it. The SIGKILL follows, since a hook that ignores SIGTERM outlives git
 * and holds the pipe open. An ended git is over once it has exited and the
 * SIGKILL was sent, since a process that left git's group, such as one in a
 * session of its own, can hold the pipe open past both signals. A git whose
 * turn comes after `ended` fired is not started, and one whose turn comes
 * after the limit is ended as it starts. A git that is not ended is over
 * when the pipe closes, which is when all it printed has arrived.
 */
export function commitRunner(bounds: CommitBounds = {}): (folder: string, args: string[], input?: string) => Promise<BoundedGit> {
  const limitMs = bounds.limitMs ?? COMMIT_LIMIT_MS;
  const until = Date.now() + limitMs;
  const { ended } = bounds;
  return (folder, args, input) =>
    new Promise((resolve) => {
      const overdue = `git ${args[0] ?? ""} did not end in ${String(limitMs / 1000)} seconds and was ended`;
      if (ended?.aborted) {
        resolve({ code: null, said: "", ended: "the commit was ended" });
        return;
      }
      const child = spawn("git", args, { cwd: folder, detached: true, stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"], ...(bounds.env === undefined ? {} : { env: bounds.env }) }) as ChildProcessByStdio<Writable | null, Readable, Readable>;
      // A git that exits before it read all of its input closes the pipe, and its exit code says why.
      child.stdin?.on("error", () => undefined);
      child.stdin?.end(input);
      let stdout = "";
      let stderr = "";
      let why: string | null = null;
      let code: number | null = null;
      let exited = false;
      let killed = false;
      let settled = false;
      let grace: NodeJS.Timeout | undefined;
      child.stdout.setEncoding("utf8");
      child.stderr.setEncoding("utf8");
      child.stdout.on("data", (text: string) => {
        if (stdout.length < COMMIT_PRINTED_CHARS) stdout += text;
      });
      child.stderr.on("data", (text: string) => {
        if (stderr.length < COMMIT_PRINTED_CHARS) stderr += text;
      });
      const signal = (name: NodeJS.Signals): void => {
        if (child.pid === undefined) return;
        try {
          // The negative id names the group git leads. While a process of the group runs, the id names no other group.
          process.kill(-child.pid, name);
        } catch {
          // The group is gone already.
        }
      };
      const settle = (): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        clearTimeout(grace);
        ended?.removeEventListener("abort", onEnded);
        resolve({ code, said: `${stderr}${stdout}`.trim(), ended: why });
      };
      const end = (reason: string): void => {
        if (settled || why !== null) return;
        why = reason;
        signal("SIGTERM");
        grace = setTimeout(() => {
          killed = true;
          signal("SIGKILL");
          // Git has exited where only what it started holds the pipe, and that may be a process outside the group.
          if (exited) settle();
        }, COMMIT_END_GRACE_MS);
      };
      const timer = setTimeout(() => end(overdue), Math.max(0, until - Date.now()));
      const onEnded = (): void => end("the commit was ended");
      ended?.addEventListener("abort", onEnded, { once: true });
      child.on("error", (error) => {
        stderr = error.message;
        settle();
      });
      child.on("exit", (exitCode) => {
        exited = true;
        code = exitCode;
        if (killed) settle();
      });
      child.on("close", (exitCode) => {
        code ??= exitCode;
        settle();
      });
    });
}

/**
 * Why a file of a worktree cannot now be written and committed on the
 * branch named, or null where it can: a rebase, a merge, a cherry-pick, a
 * revert or a `git am` is under way in the worktree, or the worktree's HEAD
 * is not that branch, a detached HEAD and another branch alike. Where git
 * cannot say, its words are the reason. A change written in the middle of a
 * rebase goes with the rebase where it is aborted and holds its continue
 * while it is not staged, a commit made there is dropped with it, and a
 * commit made on a detached HEAD is on no branch. It reads where the
 * worktree stands with one `standsAt`.
 */
export async function whyNoCommit(worktree: string, branch: string): Promise<string | null> {
  return whyNoCommitFrom(worktree, branch, await standsAt(worktree));
}

/**
 * Why a file of a worktree cannot now be written and committed on the
 * branch named, as `whyNoCommit` states, from the read of where it stands
 * the caller made with `standsAt`. Where that read is null, git is asked
 * with the commands of today: what is under way, and then the ref `HEAD`
 * names.
 */
export async function whyNoCommitFrom(worktree: string, branch: string, stands: Stands | null): Promise<string | null> {
  let under = stands?.under ?? null;
  if (stands === null) {
    try {
      under = await underWay(worktree);
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  }
  // A rebase is read first, since HEAD is detached for its length and the reason then names the rebase.
  if (under !== null) return `${under} is under way in the worktree`;
  const full = stands === null ? await gitIn(worktree, ["symbolic-ref", "--quiet", "HEAD"]).then((head) => (head.failed ? null : (head.printed[0] ?? null))) : stands.full;
  if (full !== `refs/heads/${branch}`) return `the worktree is not on the branch ${branch}`;
  return null;
}

/**
 * Commits the files of a worktree at the paths given, one or more, together
 * and nothing else, on the branch named and on no other: `git add` of those
 * paths, then one `git commit` that names them, with the subject as its
 * first paragraph and the trailers, one or more, as the lines of its second,
 * in the order given. Before the `git add` it throws the reason
 * `whyNoCommit` gives, with nothing staged and nothing committed. Git runs
 * with the person's identity and the repository's hooks, as the setup of the
 * records place commits (`records-place.ts#setUpRecords`): no option skips a
 * hook or a signature, and nothing is pushed.
 * What else is staged stays staged and is not committed, and what else is
 * changed stays changed. The commit holds each path that differs from the
 * branch's newest commit, and where none does, nothing is committed. Where
 * either command fails it throws git's words, a hook's output among them,
 * for a path that names no file as well, and every path is first taken out
 * of the index again, so each file stands written and not staged.
 *
 * The `git add` and the `git commit` run under `bounds`, as `commitRunner`
 * states: together they have `limitMs`, `COMMIT_LIMIT_MS` where none is
 * given, and `ended` ends the one under way, or starts neither where it
 * fired before. A command ended so fails as above, with the sentence that
 * it did not end in the limit and was ended, or that the commit was ended.
 * A `git commit` ended after it made the commit, in a hook that runs after
 * it such as `post-commit`, leaves the index holding each path as the
 * branch's newest commit does, and the commit stands: `commitPaths`
 * returns as after a commit that ended by itself. No `index.lock` is ever
 * removed.
 */
export async function commitPaths(worktree: string, branch: string, paths: readonly [string, ...string[]], subject: string, trailers: readonly [string, ...string[]], bounds: CommitBounds = {}): Promise<void> {
  const run = (args: string[]) => gitIn(worktree, args);
  const why = await whyNoCommit(worktree, branch);
  if (why !== null) throw new Error(why);
  const bounded = commitRunner(bounds);
  const refused = async (said: string): Promise<never> => {
    await run(["reset", "--quiet", "--", ...paths]);
    throw new Error(said);
  };
  // Git exits 0 where the index holds each path as the branch's newest commit does: a commit carried the files as they stand.
  const carried = async (): Promise<boolean> => !(await run(["diff", "--cached", "--quiet", "--", ...paths])).failed;
  const added = await bounded(worktree, ["add", "--", ...paths]);
  if (added.ended !== null) return refused(added.ended);
  if (added.code !== 0) return refused(added.said || "git add failed");
  if (await carried()) return;
  const committed = await bounded(worktree, ["commit", "-m", subject, "-m", trailers.join("\n"), "--", ...paths]);
  if (committed.ended !== null) {
    if (await carried()) return;
    return refused(committed.ended);
  }
  if (committed.code !== 0) return refused(committed.said || "git commit failed");
}
