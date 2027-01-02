// Where a worktree stands, read with one `git rev-parse` (`standsAt`), why a
// file of it cannot now be committed on a branch, and the commit of Owlery's
// under its bounds (`commitPaths`, `bounded-git.ts#commitRunner`). What is
// under way in a worktree (`underWay`) is read here and by the making of a
// work item's branch.
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { type CommitBounds, commitRunner } from "./bounded-git";
import { type GivenBack, indexWrite } from "./given-back";
import { respellNamed } from "./respelled-records";
import { git, gitIn } from "./worktree-git";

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

/** Why a worktree cannot take a commit on a branch: the reason, as the end of a sentence with no full stop, and `unread` only where git did not say what is under way there, so a later read may find that it can. */
export interface NoCommit {
  why: string;
  unread?: true;
}

/** The reason `noCommitFrom` gives alone, for a caller that asks nothing of what ends it. */
export async function whyNoCommitFrom(worktree: string, branch: string, stands: Stands | null): Promise<string | null> {
  return (await noCommitFrom(worktree, branch, stands))?.why ?? null;
}

/**
 * Why a file of a worktree cannot now be written and committed on the
 * branch named, as `whyNoCommit` states, from the read of where it stands
 * the caller made with `standsAt`. Where that read is null, git is asked
 * with the commands of today: what is under way, and then the ref `HEAD`
 * names.
 */
export async function noCommitFrom(worktree: string, branch: string, stands: Stands | null): Promise<NoCommit | null> {
  let under = stands?.under ?? null;
  if (stands === null) {
    try {
      under = await underWay(worktree);
    } catch (error) {
      return { why: error instanceof Error ? error.message : String(error), unread: true };
    }
  }
  // A rebase is read first, since HEAD is detached for its length and the reason then names the rebase.
  if (under !== null) return { why: `${under} is under way in the worktree` };
  const full = stands === null ? await gitIn(worktree, ["symbolic-ref", "--quiet", "HEAD"]).then((head) => (head.failed ? null : (head.printed[0] ?? null))) : stands.full;
  if (full !== `refs/heads/${branch}`) return { why: `the worktree is not on the branch ${branch}` };
  return null;
}

/**
 * Commits the files of a worktree at the paths given, one or more, together
 * and nothing else, on the branch named and on no other: `git add` of those
 * paths, then one `git commit` that names them, with the subject as its
 * first paragraph and the trailers, one or more, as the lines of its second,
 * in the order given. Before the `git add` it throws the reason
 * `whyNoCommit` gives, with nothing staged and nothing committed. Git runs
 * with the person's identity and signing, and runs the repository's hooks in a
 * main checkout alone (`git-hooks.ts`), and nothing is pushed.
 * What else is staged stays staged and is not committed, and what else is
 * changed stays changed. The commit holds each path that differs from the
 * branch's newest commit, and where none does, nothing is committed. Where
 * either command fails it throws git's words, those of a program git ran among them,
 * for a path that names no file as well, and every path is first taken out
 * of the index again, so each file stands written and not staged.
 *
 * Before the `git add`, each record among the paths is written again in the
 * worktree without the folders of the person's machine its text names, but
 * for the lines the branch's newest commit holds already
 * (`respelled-records.ts#respellNamed`), so a caller that compares the file
 * with the text it wrote gives one the rule leaves as it is.
 *
 * The `git add` and the `git commit` run under `bounds`, as
 * `bounded-git.ts#commitRunner` states: together they have `limitMs`,
 * `COMMIT_LIMIT_MS` where none is given, and `ended` ends the one under way, or starts neither where it
 * fired before. A command ended so fails as above, with the sentence that
 * it did not end in the limit and was ended, or that the commit was ended.
 * A `git commit` ended after it made the commit, as in a `post-commit` hook
 * of a main checkout, leaves the index holding each path as the
 * branch's newest commit does, and the commit stands: `commitPaths`
 * returns as after a commit that ended by itself. No `index.lock` is ever
 * removed.
 *
 * With `back`, the commit also holds the entry each of those records is given
 * back (`given-back.ts#GivenBack`), but for one that `paths` names, and
 * `paths` may then be empty. What the worktree holds of such a record is
 * neither read nor written, so a change no commit held stays there. A
 * `git commit` that names a path takes its text from the worktree, so this
 * one names none: it commits an index of its own, made from the branch's
 * newest commit with the entries the worktree's index holds of these paths,
 * and what else is staged there stays out of it as before.
 */
export async function commitPaths(worktree: string, branch: string, named: readonly string[], subject: string, trailers: readonly [string, ...string[]], bounds: CommitBounds = {}, back: readonly GivenBack[] = []): Promise<void> {
  const gives = back.filter(({ path }) => !named.includes(path));
  const paths = [...named, ...gives.map(({ path }) => path)];
  // A `git commit` that names no path would take all that is staged.
  if (paths.length === 0) return;
  const run = (args: string[]) => gitIn(worktree, args);
  const why = await whyNoCommit(worktree, branch);
  if (why !== null) throw new Error(why);
  await respellNamed(worktree, named);
  const bounded = commitRunner(bounds);
  // The runner of the git that reads an index of the commit's own, whose limit runs from here as the other's does.
  const folder = join(tmpdir(), `owlery-index-${randomUUID()}`);
  const own = commitRunner({ ...bounds, env: { ...(bounds.env ?? process.env), GIT_INDEX_FILE: join(folder, "index") } as Record<string, string> });
  const refused = async (said: string): Promise<never> => {
    await run(["reset", "--quiet", "--", ...paths]);
    throw new Error(said);
  };
  // Git exits 0 where the index holds each path as the branch's newest commit does: a commit carried the files as they stand.
  const carried = async (): Promise<boolean> => !(await run(["diff", "--cached", "--quiet", "--", ...paths])).failed;
  const does = async (runs: typeof bounded, args: string[], input?: string): Promise<string | null> => {
    const { ended, code, said } = await runs(worktree, args, input);
    return ended ?? (code === 0 ? null : said || `git ${args[0] ?? ""} failed`);
  };
  const { args: writes, input } = indexWrite(gives);
  const unstaged = (named.length === 0 ? null : await does(bounded, ["add", "--", ...named])) ?? (gives.length === 0 ? null : await does(bounded, writes, input));
  if (unstaged !== null) return refused(unstaged);
  if (await carried()) return;
  const message = ["-m", subject, "-m", trailers.join("\n")];
  const commits = async (): Promise<Awaited<ReturnType<typeof bounded>>> => {
    if (gives.length === 0) return bounded(worktree, ["commit", ...message, "--", ...paths]);
    try {
      await mkdir(folder, { mode: 0o700 });
      const staged = new Map((await git(worktree, ["ls-files", "--stage", "-z", "--", ...paths])).split("\0").filter((line) => line !== "").map((line) => [line.slice(line.indexOf("\t") + 1), line.split(" ")]));
      const taken = indexWrite(paths.map((path) => {
        const [mode = "", blob = ""] = staged.get(path) ?? [];
        return { path, entry: staged.has(path) ? { mode, blob } : null };
      }));
      const why = (await does(own, ["read-tree", "HEAD"])) ?? (await does(own, taken.args, taken.input));
      return why === null ? await own(worktree, ["commit", ...message]) : { code: null, said: why, ended: null };
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  };
  const committed = await commits();
  if (committed.ended !== null) {
    if (await carried()) return;
    return refused(committed.ended);
  }
  if (committed.code !== 0) return refused(committed.said || "git commit failed");
}
