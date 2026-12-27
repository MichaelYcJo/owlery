// What a work item's branch holds since its base: how many commits it holds
// after its base commit and how far it stands from its base branch, read for
// each work item of a repository with one `for-each-ref` where git can
// (`readBranches`), the commits and the files the branch changed, as the
// daemon lists them, the commit the files are read from (`changesFrom`), and
// how many commits of the branch's own change a path outside the work item's
// records, with whether the base took one of them (`buildCommits`).
import { basename } from "node:path";
import { type Changes, type CommitInfo, type FileChange } from "../shared/protocol-work-item";
import { ROUTING_TRAILERS_READ } from "./chain/record-names";
import { commitsOutside, worktreeHead } from "./commit-reads";
import { REF_FIELDS, type RefLine, baseRef, basePatterns, baseRefIn, refLines } from "./worktree-bases";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** How many of a branch's commits, and of the files it changed, the daemon lists. */
const COMMITS_LISTED = 20;
const FILES_LISTED = 50;

/** What `readBranches` is asked of one work item: its branch, the commit its count starts after, and its base branch's name, or null where it has none. */
export interface BranchAsk {
  branch: string;
  baseCommit: string;
  baseBranch: string | null;
}

/** Where a head stands from its base branch: the commit that branch stood at when it was read, or null where there is no base branch or no ref its name is read as, and how many commits the head holds that it does not and it holds that the head does not, or null where git gives no two counts. */
export interface BaseStands {
  base: string | null;
  distance: { ahead: number; behind: number } | null;
}

/** What `readBranches` gives of one work item: what `branchHead`, `newCommits` and `baseStands` at that head give of it. */
export interface BranchRead extends BaseStands {
  head: string | null;
  count: number | null;
}

/**
 * Reads, for each work item of one repository that has a branch, the
 * branch's head, how many commits it holds after its base commit
 * (`newCommits`) and where that head stands from its base branch
 * (`baseStands`), with one `for-each-ref` whose `ahead-behind` atoms count
 * each branch against each base commit and each base against each branch.
 * The answers are in the order of the asks. The head is null where the
 * branch is gone, and the base and the distance where there is no head, no base branch
 * or no ref the base's name is read as. Nothing is kept from one read to the
 * next.
 *
 * Where that one process fails, as it does on a git older than 2.41, which
 * knows no `ahead-behind`, and where a ref or a commit an atom names is not
 * in the repository, and where a branch's name holds `)`, which would end
 * its atom, the refs are read with `for-each-ref` alone, and each count with
 * the command `newCommits` and `baseStands` run, at the commits that read
 * gave. A count git cannot give is then null, as theirs is.
 */
export async function readBranches(repo: string, asks: readonly BranchAsk[]): Promise<BranchRead[]> {
  if (asks.length === 0) return [];
  const commits = [...new Set(asks.map(({ baseCommit }) => baseCommit))];
  const branches = [...new Set(asks.map(({ branch }) => branch))];
  const patterns = [...new Set([...branches.map((branch) => `refs/heads/${branch}`), ...asks.flatMap(({ baseBranch }) => (baseBranch === null ? [] : basePatterns(baseBranch)))])];
  if (!branches.some((branch) => branch.includes(")"))) {
    const atoms = [...commits, ...branches.map((branch) => `refs/heads/${branch}`)].map((name) => ` %(ahead-behind:${name})`).join("");
    const counted = await git(repo, ["for-each-ref", `--format=${REF_FIELDS}${atoms}`, ...patterns], BRANCH_OUTPUT_BYTES).then(refLines, () => null);
    if (counted !== null) {
      return asks.map(({ branch, baseCommit, baseBranch }) => {
        const line = counted.find(({ ref }) => ref === `refs/heads/${branch}`);
        if (line === undefined) return { head: null, count: null, base: null, distance: null };
        const base = baseBranch === null ? null : baseRefIn(counted, baseBranch);
        const baseLine = base === null ? undefined : counted.find(({ ref }) => ref === base);
        // Against the branch, the base's line counts the base's own commits first and the branch's second.
        const at = 2 * (commits.length + branches.indexOf(branch));
        const distance = baseLine === undefined ? null : { ahead: baseLine.counts[at + 1]!, behind: baseLine.counts[at]! };
        return { head: line.commit, count: line.counts[2 * commits.indexOf(baseCommit)]!, base: baseLine?.commit ?? null, distance };
      });
    }
  }
  let lines: RefLine[];
  try {
    lines = refLines(await git(repo, ["for-each-ref", `--format=${REF_FIELDS}`, ...patterns], BRANCH_OUTPUT_BYTES));
  } catch {
    return asks.map(() => ({ head: null, count: null, base: null, distance: null }));
  }
  return Promise.all(
    asks.map(async ({ branch, baseCommit, baseBranch }) => {
      const head = lines.find(({ ref }) => ref === `refs/heads/${branch}`)?.commit ?? null;
      if (head === null) return { head, count: null, base: null, distance: null };
      const base = baseBranch === null ? null : baseCommitIn(lines, baseBranch);
      const [count, distance] = await Promise.all([commitsAfter(repo, baseCommit, head), base === null ? null : distanceBetween(repo, base, head)]);
      return { head, count, base, distance };
    }),
  );
}

/**
 * How many commits the branch holds after `baseCommit`, read in the
 * repository: every commit since its base commit, the base's own among
 * them once the base was merged in. Null where git gives no count: the repository, the branch or the
 * commit is gone.
 */
export async function newCommits(repo: string, branch: string, baseCommit: string): Promise<number | null> {
  return commitsAfter(repo, baseCommit, `refs/heads/${branch}`);
}

/** How many commits `tip`, a commit or a ref, holds after `baseCommit`, read in the repository, or null where git gives no count. */
async function commitsAfter(repo: string, baseCommit: string, tip: string): Promise<number | null> {
  try {
    const count = Number.parseInt(await git(repo, ["rev-list", "--count", `${baseCommit}..${tip}`, "--"]), 10);
    return Number.isInteger(count) ? count : null;
  } catch {
    return null;
  }
}

/**
 * What `newCommits` and `branchHead` give of a branch, for a worktree whose
 * work stands on no branch yet: the count after `baseCommit` and the commit,
 * both read at the commit the worktree's `HEAD` stands at. Both null where
 * git cannot read the worktree's `HEAD`: the folder is gone.
 */
export async function headCounts(repo: string, worktree: string, baseCommit: string): Promise<[count: number | null, head: string | null]> {
  let head: string;
  try {
    head = await worktreeHead(worktree);
  } catch {
    return [null, null];
  }
  return [await commitsAfter(repo, baseCommit, head), head];
}

/** The commit a base's name stands at among the refs listed with `REF_FIELDS`, by `worktree-bases.ts#baseRef`'s rule, or null where no line is its ref. */
function baseCommitIn(lines: readonly RefLine[], baseBranch: string): string | null {
  const base = baseRefIn(lines, baseBranch);
  return lines.find(({ ref }) => ref === base)?.commit ?? null;
}

/**
 * Where a work item's branch stands from its base: the commit the base
 * `baseBranch` names, and the distance between the two,
 * `ahead`, how many commits `head` holds that the base does
 * not, and `behind`, how many the base holds that `head` does not. The name is
 * read as `worktree-bases.ts#baseRef` reads it, at every call, so the counts against a remote's
 * branch move when a fetch moves that branch, and no remote is asked. A commit
 * the base gained and the work item's branch merged in is counted in neither,
 * and `ahead` is none once the base holds `head`. Both are null where the name
 * is neither a local branch nor a remote's any more, or the
 * repository is gone, and the distance alone where git gives no two counts, as where `head` is gone.
 */
export async function baseStands(repo: string, baseBranch: string, head: string): Promise<BaseStands> {
  let base: string | null;
  try {
    base = baseCommitIn(refLines(await git(repo, ["for-each-ref", `--format=${REF_FIELDS}`, ...basePatterns(baseBranch)], BRANCH_OUTPUT_BYTES)), baseBranch);
  } catch {
    base = null;
  }
  return { base, distance: base === null ? null : await distanceBetween(repo, base, head) };
}

/** How many commits `head` holds that `base`, a ref or a commit, does not, and how many `base` holds that `head` does not, by one `rev-list`, or null where git gives no two counts. */
async function distanceBetween(repo: string, base: string, head: string): Promise<{ ahead: number; behind: number } | null> {
  try {
    // The symmetric difference counted by side: the base's side first, then the head's.
    const counts = /^(\d+)\t(\d+)\n?$/.exec(await git(repo, ["rev-list", "--left-right", "--count", `${base}...${head}`, "--"]));
    return counts ? { ahead: Number(counts[2]), behind: Number(counts[1]) } : null;
  } catch {
    return null;
  }
}

/** Whether the repository holds no branch of this name, which `branchHead` does not tell from a git that failed: it throws with git's words where git did not answer. */
export async function branchGone(repo: string, branch: string): Promise<boolean> {
  const ref = `refs/heads/${branch}`;
  return !(await git(repo, ["for-each-ref", "--format=%(refname)", ref])).split("\n").includes(ref);
}

/** The commit the branch points at, read in the repository, or null where the branch or the repository is gone. */
export async function branchHead(repo: string, branch: string): Promise<string | null> {
  try {
    return (await git(repo, ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`])).trim();
  } catch {
    return null;
  }
}

/** One line of git's `--numstat`: the lines added and removed, each null where git prints a dash, and what follows them. */
function numstat(line: string): { added: number | null; removed: number | null; rest: string } | undefined {
  const found = /^(\d+|-)\t(\d+|-)\t/.exec(line);
  if (!found) return undefined;
  const count = (text: string | undefined): number | null => (text === undefined || text === "-" ? null : Number(text));
  return { added: count(found[1]), removed: count(found[2]), rest: line.slice(found[0].length) };
}

/**
 * The commits `head` holds after `baseCommit`, newest first, 20 at most. A
 * commit's lines are summed over the files git counts lines of, with a moved
 * file counted as one removed and one added, as `branchChanges` counts it,
 * and a merge's lines are its difference from its first parent.
 * Null where git gives no log: the repository or a commit is gone.
 */
export async function branchCommits(repo: string, baseCommit: string, head: string): Promise<CommitInfo[] | null> {
  let log: string;
  try {
    // Each commit opens with a NUL, so a commit's first line is told from the counts under it, and from whatever git prints before a commit.
    // A merge is compared with its first parent, the branch before it: git's log prints no counts for a merge otherwise. The option is git 2.31's.
    log = await git(repo, ["log", "--no-renames", "--numstat", "--diff-merges=first-parent", `--max-count=${COMMITS_LISTED}`, "--format=%x00%h%x1f%ct%x1f%s", `${baseCommit}..${head}`, "--"], BRANCH_OUTPUT_BYTES);
  } catch {
    return null;
  }
  return log
    .split("\0")
    .slice(1)
    .map((entry) => {
      const [first = "", ...lines] = entry.split("\n");
      const [hash = "", seconds = "", ...subject] = first.split("\x1f");
      const files = lines.flatMap((line) => numstat(line) ?? []);
      const counted = files.filter((file) => file.added !== null && file.removed !== null);
      const uncounted = files.length > 0 && counted.length === 0;
      return {
        hash,
        subject: subject.join("\x1f"),
        at: Number(seconds) * 1000,
        added: uncounted ? null : counted.reduce((sum, file) => sum + (file.added ?? 0), 0),
        removed: uncounted ? null : counted.reduce((sum, file) => sum + (file.removed ?? 0), 0),
      };
    });
}

/**
 * How many commits of the branch's own `head` holds after `baseCommit` that
 * change a path outside `directory`, the work item's directory from the
 * repository's top, or any path where that is null (`commit-reads.ts#commitsOutside`,
 * which counts no merge and no commit that changes no path). A commit is the
 * branch's own where the base does not hold it, or did not before it took the
 * commit of the branch's own line that brought it (`beforeTaken`), so the count
 * stays as it was once the base takes the branch by a merge commit, whether or
 * not the branch then goes on and is taken again. Where a commit of that line
 * stands on the base's own first-parent line, as after a fast-forward either
 * way, it and those before it count where a routing trailer names the work item
 * by its directory's name (`chain/record-names.ts#ROUTING_TRAILERS_READ`), and
 * no other does, since nothing else there tells the branch's commits from the
 * base's. With no base, every commit after `baseCommit` is the
 * branch's own. `taken` says that the base took a commit that counts, by a
 * merge commit or on its own first-parent line, and is false where there is no
 * base. `count`, `base` and `distance` are how many commits `head` holds
 * after `baseCommit` and where it stands from the base, as
 * the caller read them (`readBranches`). It throws where that read gave no
 * distance, and git's words where git gives no log: the repository or a commit
 * is gone, or the log is longer than `worktree-git.ts#BRANCH_OUTPUT_BYTES`.
 */
export async function buildCommits(repo: string, baseCommit: string, head: string, { count, base, distance }: Omit<BranchRead, "head">, directory: string | null): Promise<{ count: number; taken: boolean }> {
  // A branch that stands where it was cut holds no commit, so git is not asked.
  if (head === baseCommit) return { count: 0, taken: false };
  if (base === null) return { count: (await commitsOutside(repo, baseCommit, head, null, directory)).length, taken: false };
  if (distance === null) throw new Error(`git did not say whether the base's commit ${base} holds ${head}`);
  // The base holds none of the commits after `baseCommit`, so it took none of the branch's, and git is not asked for one.
  if (count === distance.ahead) return { count: (await commitsOutside(repo, baseCommit, head, base, directory)).length, taken: false };
  let own = 0;
  let taken = false;
  let [at, outside] = [head, distance.ahead === 0 ? await beforeTaken(repo, base, head) : base];
  while (at !== outside) {
    const found = (await commitsOutside(repo, baseCommit, at, outside, directory)).length;
    own += found;
    // Every `outside` but the base itself is the base as it stood before it took `at`.
    taken ||= found > 0 && outside !== base;
    // The branch's own line down to the newest commit of it that `outside` holds: one the base took before the branch went on, or the commit the branch was cut at.
    const line = (await git(repo, ["rev-list", "--first-parent", "--parents", `${baseCommit}..${at}`, `^${outside}`, "--"], BRANCH_OUTPUT_BYTES)).trim().split("\n");
    const held = line.at(-1)!.split(" ")[1];
    if (held === undefined || held === baseCommit) break;
    [at, outside] = [held, await beforeTaken(repo, outside, held)];
  }
  // The walk ended on the base's own line, where a commit is told as the branch's by its trailer alone.
  if (at === outside && directory !== null) {
    const named = (await commitsOutside(repo, baseCommit, at, null, directory, { keys: ROUTING_TRAILERS_READ, value: basename(directory) })).length;
    return { count: own + named, taken: taken || named > 0 };
  }
  return { count: own, taken };
}

/**
 * The commit the base stood at before it took `head`, for a base `base` that
 * is or holds `head`: the first parent of the oldest commit on the base's
 * first-parent line that holds `head`. It is `head` itself where `head` stands
 * on that line, as where the base was fast-forwarded to it or it was brought up
 * to the base. It throws git's words where git fails.
 */
async function beforeTaken(repo: string, base: string, head: string): Promise<string> {
  // Each commit of the base that holds `head`, with its parents: a first parent that is no such commit is the base before it took `head`.
  const printed = await git(repo, ["rev-list", "--ancestry-path", "--parents", `${head}..${base}`, "--"], BRANCH_OUTPUT_BYTES);
  const firstParents = new Map(printed.split("\n").map((line) => line.split(" ") as [string, string]));
  let at = base;
  while (firstParents.has(at)) at = firstParents.get(at)!;
  return at;
}

/**
 * The commit a branch's changed files are read from, whole: the commit `head`
 * last shares with the base branch `baseBranch`, read as `worktree-bases.ts#baseRef`
 * reads the name at every call, so a pull request against that base would
 * show the same files, and a merge of the base brings none of the base's own.
 * `baseCommit` where no base branch is recorded, the name is no ref's, the
 * two share no commit or git cannot say.
 */
export async function changesFrom(repo: string, baseCommit: string, baseBranch: string | null, head: string): Promise<string> {
  const base = baseBranch === null ? null : await baseRef(repo, baseBranch);
  // No ref, no `merge-base`: git would fail it, and the catch would give the same commit.
  if (base === null) return baseCommit;
  try {
    // Git exits 1 and prints nothing where the two share no commit.
    return (await git(repo, ["merge-base", base, head])).trim();
  } catch {
    return baseCommit;
  }
}

/**
 * The files `head` changed since `from`, the commit `changesFrom` gives: how
 * many, the sums of the lines git counts, and the first 50 by path. A moved
 * file is one removed and one added, so every entry is one path. Null where
 * git gives no diff: the repository or a commit is gone.
 */
export async function branchChanges(repo: string, from: string, head: string): Promise<Changes | null> {
  let diff: string;
  try {
    // NUL ends each file, so a path is as it is on disk, with no quoting.
    diff = await git(repo, ["diff", "--no-renames", "--numstat", "-z", from, head, "--"], BRANCH_OUTPUT_BYTES);
  } catch {
    return null;
  }
  const files: FileChange[] = diff.split("\0").flatMap((entry) => {
    const file = numstat(entry);
    return file ? [{ path: file.rest, added: file.added, removed: file.removed }] : [];
  });
  return {
    files: files.length,
    added: files.reduce((sum, file) => sum + (file.added ?? 0), 0),
    removed: files.reduce((sum, file) => sum + (file.removed ?? 0), 0),
    list: files.slice(0, FILES_LISTED),
  };
}
