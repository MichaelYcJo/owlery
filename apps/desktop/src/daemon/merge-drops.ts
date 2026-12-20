// What a merge dropped (`frame/design.md` H1 of #825): each run of lines the
// merged commit inserted since the commit the two sides last shared that the
// merge's result does not hold, read for a merge commit or for the merge
// under way in a worktree. A run is no defect by itself: where its lines went
// is the resolver's to say and a round's to judge, so the reading guesses no
// move and decides nothing.
//
// It reads the paths of the merge's resolution with no rename paired and
// with a submodule's pointer listed: for a commit, the paths
// `git show --remerge-diff --no-renames --ignore-submodules=none` lists, and
// for a merge under way the paths where the staged content differs from git's
// own merge of the two sides, the same listing before and after the commit.
// A path the resolution moved a file away from is then read as one the result
// no longer holds. Each git command runs under the environment a resolution
// is read under (`merge-resolution.ts#RESOLUTION_ENV`),
// and every diff it reads is pinned to git's defaults where a repository's
// own configuration could change the hunks: the diff algorithm, the context
// between hunks, a text conversion and an external diff. It writes no ref, no
// index and no file of the worktree; `git merge-tree --write-tree` writes the
// objects of git's own merge alone.
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mergeResolution, RESOLUTION_ENV } from "./merge-resolution";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** A run of consecutive lines of one path that the merged commit inserted and the result does not hold. */
export interface DroppedRun {
  /** The path, from the repository's top. */
  path: string;
  /** The run's first and last line, numbered in the merged commit's file. */
  first: number;
  last: number;
  /** The run's lines, as the merged commit's file holds them. */
  lines: string[];
  /** Each commit of the merged side that `git blame`, bounded at the shared commit, names for one of the lines, in the order of the lines; none where it names only commits the shared commit holds. */
  commits: string[];
}

/** A path of the resolution the reading cannot read: one neither the shared commit nor the merged commit holds, as a path the branch renamed, or one the merged commit changed and for which git prints no lines, as a binary file. */
export interface PathNotRead {
  path: string;
  why: "in neither side" | "no lines";
}

/** What a merge dropped: the merged commit, the runs in the order git lists the resolution's paths and by first line within a path, and the paths not read; or, where the merge cannot be read, why, with no run and no path. */
export interface Drops {
  merged: string | null;
  runs: DroppedRun[];
  notRead: PathNotRead[];
  why: string | null;
}

/** What one run of git gave: what it printed, or why it failed, as `merge-resolution.ts` says it. */
type Ran = { printed: string } | { why: string };

/** Each diff's flags that hold a repository's own configuration off the hunks: git's default algorithm, no context fused between hunks, no text conversion, no external diff, no colour and paths from the top. */
const PINNED_DIFF = ["--no-color", "--no-ext-diff", "--no-textconv", "--no-relative", "--no-renames", "--diff-algorithm=myers", "--inter-hunk-context=0"];

/** A commit's id as git prints it: forty hexadecimal digits, or sixty-four in a repository of SHA-256. */
const COMMIT_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** A hunk's header of a diff: the first line and the count of each side, a count git leaves out being 1. */
const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/u;

/** Why a reading gives nothing, as a `Drops` with no run and no path. */
const refused = (why: string): Drops => ({ merged: null, runs: [], notRead: [], why });

/**
 * Runs git with `args` in `top` under `RESOLUTION_ENV`, with a signature's
 * check held off and pathspecs read as literal paths, and gives what it
 * printed where it exited with a code `codes` holds, else the first line it
 * wrote to its error output, or that it exited with its code.
 */
function run(top: string, args: readonly string[], codes: readonly number[] = [0]): Promise<Ran> {
  return new Promise((done) => {
    execFile("git", ["-c", "log.showSignature=false", "--literal-pathspecs", ...args], { cwd: top, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, env: { ...process.env, ...RESOLUTION_ENV } }, (error, stdout, stderr) => {
      const code = error === null ? 0 : typeof error.code === "number" ? error.code : null;
      if (code !== null && codes.includes(code)) return done({ printed: stdout });
      const first = (stderr.trim().split("\n")[0] ?? "").trim();
      done({ why: first !== "" ? first : `\`git ${args[0] ?? ""}\` exited ${String(code ?? 1)}` });
    });
  });
}

/** The fields git printed with `-z`, each not empty. */
const fields = (printed: string): string[] => printed.split("\0").filter((field) => field !== "");

/**
 * The lines of a diff of one path read by hunk: for each hunk whose old side
 * holds no line, each line of its new side by its number there, with its
 * text, and for every hunk, the numbers of the lines of its old side.
 */
function hunksOf(diff: string): { inserted: Map<number, string>; removed: Set<number> } {
  const inserted = new Map<number, string>();
  const removed = new Set<number>();
  let old = 0;
  let next = 0;
  let insertion = false;
  // The lines before the first hunk name the file: its `---` line counts as a removed line 0, which no file holds, and its `+++` line falls in no hunk that inserts.
  for (const line of diff.split("\n")) {
    const header = HUNK.exec(line);
    if (header !== null) {
      [old, next] = [Number(header[1]), Number(header[3])];
      insertion = header[2] === "0";
      continue;
    }
    if (line.startsWith("-")) removed.add(old++);
    else if (line.startsWith("+")) {
      if (insertion) inserted.set(next, line.slice(1));
      next++;
    }
  }
  return { inserted, removed };
}

/** The commit `git blame --line-porcelain` names for each line, by the line's number in the file blamed, leaving out each line it gives to a boundary commit. */
function blamedOf(porcelain: string): Map<number, string> {
  const blamed = new Map<number, string>();
  let commit = "";
  let line = 0;
  let boundary = false;
  for (const text of porcelain.split("\n")) {
    const header = /^([0-9a-f]{40}|[0-9a-f]{64}) \d+ (\d+)/u.exec(text);
    if (header !== null) [commit, line, boundary] = [header[1] ?? "", Number(header[2]), false];
    else if (text === "boundary") boundary = true;
    else if (text.startsWith("\t") && !boundary) blamed.set(line, commit);
  }
  return blamed;
}

/** The runs of one path: the dropped lines, the inserted lines the removed ones hold, grouped where their numbers follow each other. */
function runsOf(path: string, inserted: ReadonlyMap<number, string>, removed: ReadonlySet<number>): DroppedRun[] {
  const dropped = [...inserted.keys()].filter((line) => removed.has(line)).sort((a, b) => a - b);
  const runs: DroppedRun[] = [];
  for (const line of dropped) {
    const last = runs.at(-1);
    if (last !== undefined && last.last === line - 1) {
      last.last = line;
      last.lines.push(inserted.get(line) ?? "");
    } else runs.push({ path, first: line, last: line, lines: [inserted.get(line) ?? ""], commits: [] });
  }
  return runs;
}

/** The paths of `paths` that `commit`'s tree holds, as git lists them, or why git could not list them. */
async function holds(top: string, commit: string, paths: readonly string[]): Promise<Set<string> | string> {
  const listed = await run(top, ["ls-tree", "-r", "-z", "--name-only", "--full-tree", commit, "--", ...paths]);
  return "why" in listed ? listed.why : new Set(fields(listed.printed));
}

/**
 * The runs and the paths not read of a merge whose sides are `shared` and
 * `merged`, over the resolution's `paths` in their order, where `toResult`
 * holds the arguments that name the two sides of the diff from the merged
 * commit to the result. Gives why where a git command fails.
 */
async function readPaths(top: string, shared: string, merged: string, paths: readonly string[], toResult: readonly string[]): Promise<Drops> {
  if (paths.length === 0) return { merged, runs: [], notRead: [], why: null };
  const inShared = await holds(top, shared, paths);
  if (typeof inShared === "string") return refused(inShared);
  const inMerged = await holds(top, merged, paths);
  if (typeof inMerged === "string") return refused(inMerged);
  // Each path the merged commit changed since the shared commit, and whether git counts its lines: a binary file's count is `-`.
  const counted = await run(top, ["diff", "--numstat", "-z", ...PINNED_DIFF, shared, merged, "--", ...paths]);
  if ("why" in counted) return refused(counted.why);
  const changed = new Map(fields(counted.printed).map((record) => [record.split("\t").slice(2).join("\t"), record.startsWith("-\t")] as const));
  const runs: DroppedRun[] = [];
  const notRead: PathNotRead[] = [];
  for (const path of paths) {
    if (!inShared.has(path) && !inMerged.has(path)) {
      notRead.push({ path, why: "in neither side" });
      continue;
    }
    const binary = changed.get(path);
    if (binary === undefined) continue;
    if (binary) {
      notRead.push({ path, why: "no lines" });
      continue;
    }
    const added = await run(top, ["diff", "-U0", ...PINNED_DIFF, shared, merged, "--", path]);
    if ("why" in added) return refused(added.why);
    const { inserted } = hunksOf(added.printed);
    if (inserted.size === 0) continue;
    const kept = await run(top, ["diff", "-U0", ...PINNED_DIFF, ...toResult, "--", path]);
    if ("why" in kept) return refused(kept.why);
    const found = runsOf(path, inserted, hunksOf(kept.printed).removed);
    if (found.length === 0) continue;
    const blame = await run(top, ["blame", "--line-porcelain", "--ignore-revs-file", "", ...found.flatMap((dropped) => ["-L", `${String(dropped.first)},${String(dropped.last)}`]), `^${shared}`, merged, "--", path]);
    if ("why" in blame) return refused(blame.why);
    const blamed = blamedOf(blame.printed);
    for (const dropped of found) {
      const commits = new Set<string>();
      for (let line = dropped.first; line <= dropped.last; line++) {
        const commit = blamed.get(line);
        if (commit !== undefined) commits.add(commit);
      }
      runs.push({ ...dropped, commits: [...commits] });
    }
  }
  return { merged, runs, notRead, why: null };
}

/** The one commit the two sides share, or why there is not one. */
async function sharedOf(top: string, branch: string, merged: string): Promise<string | { why: string }> {
  const bases = await run(top, ["merge-base", "--all", branch, merged], [0, 1]);
  if ("why" in bases) return bases;
  const listed = bases.printed.split("\n").filter((line) => line !== "");
  if (listed.length === 0) return { why: "the two sides share no commit" };
  if (listed.length > 1) return { why: `the two sides share ${String(listed.length)} commits, and the reading reads a merge whose sides share one` };
  return listed[0] ?? "";
}

/** What the commit `merge` dropped: its first parent is the branch's side, its second the merged commit, and its tree the result. */
async function commitDrops(top: string, merge: string): Promise<Drops> {
  // Why the order cannot read the commit's resolution, which this reading cannot read either.
  const resolution = await mergeResolution(top, merge);
  if (resolution.why !== null) return refused(resolution.why);
  // The resolution's paths with no rename paired, and a submodule's pointer listed whatever the repository's configuration says, as the listing of a merge under way gives them: rename detection names only the path a moved file went to, and the path it left holds the merged side's lines.
  const listed = await run(top, ["show", "--remerge-diff", "--no-renames", "--ignore-submodules=none", "--format=", "--name-only", "-z", merge]);
  if ("why" in listed) return refused(listed.why);
  const parents = await run(top, ["rev-parse", `${merge}^1`, `${merge}^2`, `${merge}^{commit}`]);
  if ("why" in parents) return refused(parents.why);
  const [branch = "", merged = "", commit = ""] = parents.printed.split("\n");
  const shared = await sharedOf(top, branch, merged);
  if (typeof shared !== "string") return refused(shared.why);
  return readPaths(top, shared, merged, fields(listed.printed), [merged, commit]);
}

/** What the merge under way in the worktree whose top is `top` drops: `HEAD` is the branch's side, the commit `MERGE_HEAD` names the merged commit, and the staged content the result. `gitPath` is where git keeps `MERGE_HEAD`, relative to `from`. */
async function underWayDrops(top: string, from: string, gitPath: string, head: string): Promise<Drops> {
  const marker = resolve(from, gitPath);
  if (!existsSync(marker)) return refused("no merge is under way in this worktree");
  const named = readFileSync(marker, "utf8").split("\n").map((line) => line.trim()).filter((line) => COMMIT_ID.test(line));
  if (named.length !== 1) return refused(`the merge under way merges ${String(named.length)} commits, and the reading reads a merge of one commit`);
  const merged = named[0] ?? "";
  const unmerged = await run(top, ["ls-files", "-u", "-z"]);
  if ("why" in unmerged) return refused(unmerged.why);
  const conflicts = [...new Set(fields(unmerged.printed).map((entry) => entry.slice(entry.indexOf("\t") + 1)))];
  if (conflicts.length > 0) return refused(`the merge under way still holds a path in conflict: ${conflicts.map((path) => `\`${path}\``).join(", ")}`);
  const shared = await sharedOf(top, head, merged);
  if (typeof shared !== "string") return refused(shared.why);
  // Git's own merge of the two sides: the first field is its tree, whether or not git met a conflict.
  const own = await run(top, ["merge-tree", "--write-tree", "--no-messages", "--name-only", "-z", head, merged], [0, 1]);
  if ("why" in own) return refused(own.why);
  const tree = fields(own.printed)[0] ?? "";
  // With no rename paired and a submodule's pointer listed, as the listing of the commit made from it gives them.
  const differs = await run(top, ["diff", "--cached", "--name-only", "-z", "--no-relative", "--no-renames", "--ignore-submodules=none", tree]);
  if ("why" in differs) return refused(differs.why);
  return readPaths(top, shared, merged, fields(differs.printed), ["--cached", merged]);
}

/**
 * What a merge dropped, read in `worktree`: of the commit `merge` where one
 * is given, else of the merge under way there. Gives each dropped run with its
 * path, its first and last line in the merged commit's file, its lines and the
 * commits of the merged side that added them, and each path of the
 * resolution it cannot read, with which reason. Gives no run and no path, and
 * why, where the merge has other than two sides, where the two sides share no
 * commit or more than one, where no merge is under way or a path of it is
 * still in conflict, and where a git command fails, with the first line git
 * wrote to its error output. It writes no ref, no index and no file of the
 * worktree, and throws nothing.
 */
export async function mergeDrops(worktree: string, merge?: string): Promise<Drops> {
  // Git prints the top, then where it keeps `MERGE_HEAD` relative to the folder it runs in, then the head's commit.
  const where = await run(worktree, ["rev-parse", "--show-toplevel", ...(merge === undefined ? ["--git-path", "MERGE_HEAD", "HEAD^{commit}"] : [])]);
  if ("why" in where) return refused(where.why);
  const [top = "", gitPath = "", head = ""] = where.printed.split("\n");
  return merge === undefined ? underWayDrops(top, worktree, gitPath, head) : commitDrops(top, merge);
}
