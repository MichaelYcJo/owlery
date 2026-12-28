// The reads of commits and paths a chain makes in a worktree: the commit a
// name gives, whether one commit holds another, the files of the worktree no
// commit holds and its environment files, the paths a commit or a
// range changed and those a push would send, the trailers of a line's
// commits, the work another work item's branch gave, where an inspection
// lapsed, and a file as a commit holds it.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readlinkSync } from "node:fs";
import { basename, join } from "node:path";
import { type TakenWork } from "../shared/protocol-chain";
import { takenFromGained } from "./base-gained";
import { mergeResolution } from "./merge-resolution";
import { type SharedState, sameShared, sharedState } from "./shared-state";
import { looseInside } from "./submodule-loose";
import { baseRef } from "./worktree-bases";
import { BRANCH_OUTPUT_BYTES, git, gitIn } from "./worktree-git";

/**
 * The real path of the repository's common git folder, which a commit in any
 * of its worktrees writes. Git prints it with every link on it followed, a
 * worktree's `.git` file that names its folder through a link among them. It
 * throws git's words where git names none.
 */
export async function gitFolderOf(worktree: string): Promise<string> {
  return (await git(worktree, ["rev-parse", "--path-format=absolute", "--git-common-dir"])).trim();
}

/** The real path of a worktree's own git directory, which holds its index and its submodules' git directories: a folder below `worktrees/` of the common git folder for a linked worktree. It throws git's words where git names none. */
export async function gitDirectoryOf(worktree: string): Promise<string> {
  return (await git(worktree, ["rev-parse", "--path-format=absolute", "--git-dir"])).trim();
}

/** The commit a worktree's HEAD names, whole. It throws git's words where git cannot say. */
export async function worktreeHead(worktree: string): Promise<string> {
  return (await git(worktree, ["rev-parse", "--verify", "HEAD^{commit}"])).trim();
}

/** The commit a name gives in a worktree, whole, or null where it names none: a hash, shortened or whole, a branch or a remote's branch. */
export async function commitNamed(worktree: string, name: string): Promise<string | null> {
  try {
    return (await git(worktree, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`])).trim() || null;
  } catch {
    return null;
  }
}

/**
 * Each name as git resolves it to a commit, whole, or null where git prints
 * it `missing` or `ambiguous`, which a name of no object, a name of an object
 * that is no commit and a short name of more than one object print: one
 * `git cat-file --batch-check` reads a line `<name>^{commit}` for each name
 * on its input, and prints one line for each. A name that holds a line's end
 * would be two lines of that input, so it is given null and not asked. Each
 * name is asked once, in the order given, and no name asks git nothing. It
 * throws git's words where git fails, and where git prints another count of
 * lines than it was asked.
 */
export async function commitsNamed(worktree: string, names: readonly string[]): Promise<Map<string, string | null>> {
  const named = new Map<string, string | null>(names.map((name) => [name, null]));
  const asked = [...named.keys()].filter((name) => name !== "" && !/[\r\n]/u.test(name));
  if (asked.length === 0) return named;
  const printed = await new Promise<string>((resolve, reject) => {
    const child = execFile("git", ["cat-file", "--batch-check=%(objectname) %(objecttype)"], { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout);
    });
    // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell (`bounded-git.ts#gitWith`).
    child.stdin?.on("error", () => {});
    child.stdin?.end(asked.map((name) => `${name}^{commit}\n`).join(""));
  });
  const lines = printed.split("\n").slice(0, -1);
  if (lines.length !== asked.length) throw new Error(`git printed ${String(lines.length)} lines for ${String(asked.length)} names asked of it`);
  asked.forEach((name, at) => {
    const [object = "", type = ""] = (lines[at] ?? "").split(" ");
    named.set(name, type === "commit" ? object : null);
  });
  return named;
}

/** The newest commit on the head's own line that changed the file at `path`, from the worktree's top, whole, or null where none did. It throws git's words where git fails. */
export async function newestCommitOf(worktree: string, path: string): Promise<string | null> {
  return (await git(worktree, ["log", "-1", "--first-parent", "--no-show-signature", "--format=%H", "HEAD", "--", `:(literal)${path}`])).trim() || null;
}

/** Whether the commit `holder` holds the commit `held`: `held` is `holder` or one of its ancestors. It throws git's words where either names no commit. */
export async function holdsCommit(worktree: string, holder: string, held: string): Promise<boolean> {
  const asked = await gitIn(worktree, ["merge-base", "--is-ancestor", held, holder]);
  if (!asked.failed) return true;
  // Git exits 1 with no word where the commit is no ancestor, and with its words where it could not say.
  if (asked.said !== "" && !asked.said.startsWith("Command failed")) throw new Error(asked.said);
  return false;
}

/** The commit the id `id` names, whole, where the repository holds one whose id opens with it and the commit `holder` is or holds it, and null otherwise: what a base's commit an inspection recorded (`inspection-records.ts#readBaseWord`) still names of the base. It throws git's words where `holder` names no commit. */
export async function heldCommit(worktree: string, id: string, holder: string): Promise<string | null> {
  const commit = await commitNamed(worktree, id);
  return commit !== null && commit.startsWith(id) && (await holdsCommit(worktree, holder, commit)) ? commit : null;
}

/**
 * One commit two names both hold, whole: what `git merge-base` prints for
 * them, which is one of them where they share more than one newest commit.
 * Null where they share none, and where either names no commit. It is read
 * where any such commit answers: whether the two share one at all
 * (`chain/standing.ts#whyNoBase`), the base's commit a chain's records name
 * (`chain/standing.ts#baseOf`, `chain-command-here.ts#baseHere`), and how far back on the branch's own line
 * its newest commit of a kind is searched for (`chain/standing.ts#standingOf`).
 * What a branch changed is read from `branchedAt` or `sinceFork`, since what
 * only another shared commit holds would read as the branch's own here.
 */
export async function sharedCommit(worktree: string, one: string, other: string): Promise<string | null> {
  const asked = await gitIn(worktree, ["merge-base", one, other]);
  return asked.failed ? null : (asked.printed[0] ?? null);
}

/**
 * Where two names went apart, as a commit to read what one of them changed
 * from: the state they last shared (`shared-state.ts#sharedState`), or
 * `sharedCommit` where git makes no merge of the commits they share. Git's
 * merge of more than one shared commit is a commit no name holds, whose
 * ancestors are what the shared commits hold, so a walk that leaves it out
 * leaves each of them out. `shared` is the state it was read from. Null where
 * the two share no commit, and where either names none.
 */
export async function branchedAt(worktree: string, one: string, other: string): Promise<{ commit: string; shared: SharedState } | null> {
  const shared = await sharedState(worktree, one, other);
  if (shared.state !== null) return { commit: shared.state, shared };
  const commit = shared.commits.length === 0 ? null : await sharedCommit(worktree, one, other);
  return commit === null ? null : { commit, shared };
}

/**
 * What `git diff` is given to print what `to` changed since `from` and it
 * went apart: the state the two last shared and `to`, with the paths at which
 * the commits they share conflict, where that state holds what git's merge
 * wrote; or `<from>...<to>`, which git reads from one shared commit, where
 * they have no shared state. In the second case the diff throws git's words
 * where the two share no commit and where either names none.
 */
async function sinceFork(worktree: string, from: string, to: string): Promise<{ range: string[]; conflicts: string[] }> {
  const { state, conflicts } = await sharedState(worktree, to, from);
  return state === null ? { range: [`${from}...${to}`], conflicts: [] } : { range: [state, to], conflicts };
}

/** What a chain asks git of its base at one head, each question as the function of its name states it. */
export interface BaseReads {
  commitNamed(name: string): Promise<string | null>;
  baseRef(name: string): Promise<string | null>;
  sharedCommit(one: string, other: string): Promise<string | null>;
  holdsCommit(holder: string, held: string): Promise<boolean>;
}

/**
 * The reads of a chain's base in a worktree for one stage or one command:
 * each starts the command of `commitNamed`, `worktree-bases.ts#baseRef`, `sharedCommit` or
 * `holdsCommit` the first time it is asked a question, and gives the same
 * answer, or throws the same error, when the same question comes again.
 * `known` is a name whose commit the caller already read, with `worktree-stands.ts#standsAt`,
 * which `commitNamed` then gives without asking git. The caller makes one
 * for one step and drops it, so no answer outlives the step.
 */
export function readsAt(worktree: string, known?: { name: string; commit: string | null }): BaseReads {
  const answers = new Map<string, Promise<unknown>>();
  const once = <T>(question: readonly string[], ask: () => Promise<T>): Promise<T> => {
    const key = JSON.stringify(question);
    const answered = answers.get(key) as Promise<T> | undefined;
    if (answered !== undefined) return answered;
    const answer = ask();
    answers.set(key, answer);
    return answer;
  };
  if (known !== undefined) answers.set(JSON.stringify(["commitNamed", known.name]), Promise.resolve(known.commit));
  return {
    commitNamed: (name) => once(["commitNamed", name], () => commitNamed(worktree, name)),
    baseRef: (name) => once(["baseRef", name], () => baseRef(worktree, name)),
    sharedCommit: (one, other) => once(["sharedCommit", one, other], () => sharedCommit(worktree, one, other)),
    holdsCommit: (holder, held) => once(["holdsCommit", holder, held], () => holdsCommit(worktree, holder, held)),
  };
}

/** The paths git prints between NUL characters, in its order, each once. */
function nulPaths(printed: string): string[] {
  return [...new Set(printed.split("\0").map((path) => path.replace(/^\n+/, "")).filter((path) => path !== ""))];
}

/**
 * The paths of a worktree that hold a change no commit holds, a staged one
 * and one not staged alike, and its untracked files, each by its own path
 * from the worktree's top. A file that was moved is both of its paths. The
 * files git ignores are none. After them stands each file changed or new
 * inside an initialized submodule, which this git does not name
 * (`submodule-pointers.ts`), but for those git's configuration of the
 * repository has it ignore (`submodule-loose.ts#looseInside`). A submodule that read could not look inside, and a file it could not compare,
 * give no path: whether they changed is not known. It throws git's words where
 * git cannot say.
 */
export async function uncommittedPaths(worktree: string): Promise<string[]> {
  const printed = await git(worktree, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--untracked-files=all"], BRANCH_OUTPUT_BYTES);
  const paths: string[] = [];
  const entries = printed.split("\0");
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index] ?? "";
    if (entry.length < 4) continue;
    paths.push(entry.slice(3));
    // A rename's or a copy's entry is followed by the path it came from.
    if ("RC".includes(entry.charAt(0)) || "RC".includes(entry.charAt(1))) paths.push(entries[++index] ?? "");
  }
  return [...new Set([...paths.filter((path) => path !== ""), ...(await looseInside(worktree))])];
}

/** Whether a path's last part names an environment file: `.env`, or a name that opens with `.env.`. */
export function isEnvFile(path: string): boolean {
  const name = basename(path);
  return name === ".env" || name.startsWith(".env.");
}

/**
 * The hash of each file of the worktree whose name is `.env` or opens with
 * `.env.` (`isEnvFile`), whether git tracks it, leaves it untracked or
 * ignores it, by its path from the worktree's top: the SHA-256 of its bytes,
 * or of its target for a link. Two `git ls-files` list them: the tracked and
 * the untracked files git does not ignore, narrowed to such names, and the
 * files git ignores. An ignored folder is not walked, as `git ls-files
 * --directory` names it whole, so a file in one, such as a package's under
 * `node_modules`, is none. A tracked file the worktree no longer holds, and
 * a file that is gone between git's list and its read, is none. It throws
 * git's words where git cannot say.
 */
export async function envFileHashes(worktree: string): Promise<Map<string, string>> {
  const kept = await git(worktree, ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ":(glob)**/.env", ":(glob)**/.env.*"], BRANCH_OUTPUT_BYTES);
  const ignored = await git(worktree, ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory"], BRANCH_OUTPUT_BYTES);
  const hashes = new Map<string, string>();
  for (const path of [...nulPaths(kept), ...nulPaths(ignored)]) {
    if (!isEnvFile(path)) continue;
    const file = join(worktree, path);
    try {
      const stat = lstatSync(file);
      const bytes = stat.isSymbolicLink() ? Buffer.from(`link:${readlinkSync(file)}`) : stat.isFile() ? readFileSync(file) : null;
      if (bytes !== null) hashes.set(path, createHash("sha256").update(bytes).digest("hex"));
    } catch {
      // Gone between git's list and the read.
    }
  }
  return hashes;
}

/**
 * The paths that a commit of `from..to` adds, changes or changes the type
 * of, each once, in git's order: what a push of `to` sends that `from` does
 * not hold, such as a file committed with `git add --force`, though a later
 * commit of the branch removes it, and a link a commit makes a file. A merge
 * commit's own paths are read as `--cc` gives them: a path its result holds
 * as none of its parents held it, such as a file added while resolving it,
 * and no path it only took from a parent. A path a commit only removes sends
 * nothing, and is none. Which of them Owlery refuses to send is
 * `env-files.ts#unsentPaths`'s. It throws git's words where either names no
 * commit.
 */
export async function sentPaths(worktree: string, from: string, to: string): Promise<string[]> {
  // With an empty format and -z, git separates every path by NUL; nulPaths drops the empty entries, and a path two commits touch is given once.
  return nulPaths(await git(worktree, ["log", "--format=", "--name-only", "--no-renames", "--diff-filter=d", "--cc", "-z", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES));
}

/** The paths given that the repository's ignore rules ignore, as `git check-ignore --no-index --stdin` names them, tracked or not, in the order git names them, and where `untracked` is given only those the index does not hold. It throws git's words where `git check-ignore` fails other than by naming no path. */
export async function ignoredAmong(worktree: string, paths: readonly string[], untracked = false): Promise<string[]> {
  if (paths.length === 0) return [];
  const printed = await new Promise<string>((done, failed) => {
    const child = execFile("git", ["check-ignore", ...(untracked ? [] : ["--no-index"]), "--stdin", "-z"], { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      // Exit code 1: no path given is ignored.
      if (error && error.code !== 1) failed(new Error(stderr.trim() || error.message));
      else done(stdout);
    });
    child.stdin?.end(paths.map((path) => `${path}\0`).join(""));
  });
  return nulPaths(printed);
}

/**
 * The paths one commit changed, as the pull request check's `touched` reads
 * them (`pr-check/skills/code-review/scripts/chain_check.py`): against its
 * parent, the first commit's own files, and none for a merge, which the
 * command prints nothing for. It throws git's words where the name is no
 * commit.
 */
export async function pathsOfCommit(worktree: string, commit: string): Promise<string[]> {
  return nulPaths(await git(worktree, ["diff-tree", "--no-commit-id", "--name-only", "-r", "--root", "-z", commit], BRANCH_OUTPUT_BYTES));
}

/**
 * The paths the commits that `to` holds and `from` does not changed, each
 * once, a merge's own changes left out, and with `outside`, a commit, the
 * commits it holds left out too. With the base's own commit there, they are
 * the commits the base does not hold, as the pull request check's rounds arm
 * walks them
 * (`pr-check/skills/code-review/scripts/chain_check.py#follows`). A merge's
 * resolution is read apart, which the order owes a round for where it
 * changed a path outside the work item's directory
 * (`round-commits.ts#owingRound`). With `pathspecs`, only the paths git
 * selects by them are given, as that walk reads the broad gate's input. It
 * throws git's words where a name is no commit and where git refuses a
 * pathspec.
 */
export async function pathsOfCommits(worktree: string, from: string, to: string, outside: string | null = null, pathspecs: readonly string[] = []): Promise<string[]> {
  // `--full-history` keeps git from pruning a side line whose merge left the tree as one parent's, so each commit is read as the walk reads it.
  return nulPaths(await git(worktree, ["log", "--full-history", "--format=", "--name-only", "-z", `${from}..${to}`, ...(outside === null ? [] : [`^${outside}`]), ...(pathspecs.length === 0 ? [] : ["--", ...pathspecs])], BRANCH_OUTPUT_BYTES));
}

/**
 * The values of the trailers of the keys given in the commits of `to`'s own line that no name
 * of `outside` holds: the commits `git log --first-parent` walks from `to`,
 * less each commit that a name of `outside` names or holds, the oldest
 * commit's first and each value once. With a work item's base commit and
 * its base branch as `outside`, a commit of the base is none of them,
 * whether a merge, a fast-forward or a rebase put it on the branch, so it
 * adds no other work item's trailer. A commit that only another name holds,
 * a remote's branch that runs ahead of the base named for one, is read
 * where it stands on the line. What git reads as a trailer of one of those
 * keys in a
 * commit's message counts, so a line of a message's first paragraph and a
 * sentence that names the key are none. It throws git's words where a name
 * names no commit.
 */
export async function trailerValues(worktree: string, outside: readonly string[], to: string, keys: readonly string[]): Promise<string[]> {
  const printed = await git(worktree, ["log", "--first-parent", "--reverse", `--format=%(trailers:${keys.map((key) => `key=${key},`).join("")}valueonly)`, to, ...outside.map((name) => `^${name}`)], BRANCH_OUTPUT_BYTES);
  return [...new Set(printed.split("\n").map((line) => line.trim()).filter((line) => line !== ""))];
}

/** Whether git's read of the commit's message finds a trailer of one of `keys`, whatever its value. It throws git's words where the name names no commit. */
export async function carriesTrailer(worktree: string, commit: string, keys: readonly string[]): Promise<boolean> {
  const printed = await git(worktree, ["log", "-1", `--format=%(trailers:${keys.map((key) => `key=${key}`).join(",")})`, commit, "--"]);
  return printed.trim() !== "";
}

/** The value of a routing trailer that names no work item, which the pull request check prints and does not refuse (`pr-check/skills/code-review/scripts/chain_check.py#NO_WORK_ITEM`). */
export const NO_WORK_ITEM = "no work item";

/**
 * The work another work item's branch gave `to` before a name of `outside`
 * held it: the oldest of the commits `to` holds and no name of `outside`
 * holds, in the order `git log --date-order --reverse` lists them, that is
 * no merge, whose author email and committer email are the same with case
 * folded, and that carries a trailer of one of `keys` whose value is
 * neither `own` nor `NO_WORK_ITEM`, with that value as `workItem`. These
 * are the commits the pull request check refuses once no declaration of
 * the pull request names that work item
 * (`pr-check/skills/code-review/scripts/chain_check.py#routing_trailers`),
 * read by git's own trailer parser as the check reads them. `at` is the
 * oldest commit of `to`'s first-parent line, walked from `to` through each
 * listed commit's first parent, that is the commit or holds it among its
 * listed ancestors: the merge whose other side brought it, or the commit
 * itself where it stands on that line, as after a fast-forward. With a work
 * item's base commit and its base branch as `outside`, a commit of the base
 * is none of them, whether a merge of the base or a rebase onto it put it
 * on the branch, and a squash merge of the other work into the base leaves
 * the commits the branch took listed. Null where no listed commit is one.
 * One `git log` reads it all. It throws git's words where a name names no
 * commit.
 */
export async function takenWork(worktree: string, outside: readonly string[], to: string, own: string | null, keys: readonly string[]): Promise<Omit<TakenWork, "says"> | null> {
  const format = `--format=%H%x1f%P%x1f%ae%x1f%ce%x1f%(trailers:${keys.map((key) => `key=${key},`).join("")}valueonly,separator=%x1e)`;
  const printed = await git(worktree, ["log", "-z", "--date-order", "--reverse", format, to, ...outside.map((name) => `^${name}`)], BRANCH_OUTPUT_BYTES);
  const listed = printed
    .split("\0")
    .map((entry) => entry.replace(/^\n+/, "").split("\x1f"))
    .filter((fields) => fields.length === 5)
    .map(([commit = "", parents = "", author = "", committer = "", values = ""]) => ({ commit, parents: parents.split(" ").filter((parent) => parent !== ""), author, committer, values: values.split("\x1e").map((value) => value.trim()) }));
  const byCommit = new Map(listed.map((entry) => [entry.commit, entry]));
  // The first-parent line from `to`, the newest first, as far as its commits are listed. `to` is listed last: it is the one listed commit no listed commit has as a parent, and `--date-order --reverse` lists no commit before its parents.
  const line: string[] = [];
  for (let at = listed.at(-1)?.commit; at !== undefined && byCommit.has(at); at = byCommit.get(at)?.parents[0]) line.push(at);
  // Each listed commit by the oldest commit of the line that holds it: the line is walked from its oldest, so a commit an older one holds is taken by that one first.
  const takenAt = new Map<string, string>();
  for (const at of line.reverse()) {
    const reach = [at];
    for (let next = reach.pop(); next !== undefined; next = reach.pop()) {
      if (takenAt.has(next)) continue;
      takenAt.set(next, at);
      reach.push(...(byCommit.get(next)?.parents.filter((parent) => byCommit.has(parent)) ?? []));
    }
  }
  for (const { commit, parents, author, committer, values } of listed) {
    if (parents.length > 1 || author.trim().toLowerCase() !== committer.trim().toLowerCase()) continue;
    const workItem = values.find((value) => value !== "" && value !== own && value !== NO_WORK_ITEM);
    const at = takenAt.get(commit);
    if (workItem !== undefined && at !== undefined) return { at, commit, workItem };
  }
  return null;
}

/**
 * The commits on `to`'s own line after `from`, the oldest first, each with
 * its subject and the paths at which its tree differs from its first
 * parent's: what `git log --first-parent --reverse` walks for `from..to`,
 * so a merge on that line is one commit, with the paths its merge brought,
 * and its parent's own commits are not walked. A build reads its phase's
 * commits from it (`build-stages.ts#phaseCommits`). It throws git's words
 * where either names no commit.
 */
export async function lineCommits(worktree: string, from: string, to: string): Promise<{ commit: string; subject: string; paths: string[] }[]> {
  const printed = await git(worktree, ["log", "--first-parent", "--reverse", "--format=%H%x00%s", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES);
  const listed: { commit: string; subject: string; paths: string[] }[] = [];
  for (const line of printed.split("\n").filter((each) => each !== "")) {
    const [commit = "", subject = ""] = line.split("\0");
    listed.push({ commit, subject, paths: await pathsBetween(worktree, `${commit}^`, commit) });
  }
  return listed;
}

/**
 * The commits on `to`'s own line after `from`, the newest first, each with
 * its subject: what `git log --first-parent` walks for `from..to`, so a
 * merge on that line is one commit and its parent's own commits are not
 * walked. A crafter's stage reads the newest building stage's end from it
 * (`build-stages.ts#runsSince`). It throws git's words where either names
 * no commit.
 */
export async function lineSubjects(worktree: string, from: string, to: string): Promise<{ commit: string; subject: string }[]> {
  const printed = await git(worktree, ["log", "--first-parent", "--format=%H%x00%s", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES);
  return printed
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => {
      const [commit = "", subject = ""] = line.split("\0");
      return { commit, subject };
    });
}

/** What a walk of commits leaves out: whether the path a commit changed, both given, is none of the walk's. */
export type LeftOut = (path: string, commit: string) => boolean | Promise<boolean>;

/**
 * The commits on `to`'s own line after `from` that change a path `leftOut`
 * does not take, the oldest first, each with its subject: of the commits
 * `git log --first-parent --reverse` walks for `from..to`, each whose tree
 * differs from its first parent's at such a path, read from the worktree's
 * top. A merge on that line is named by its merge commit and read against
 * its first parent, and its parent's own commits are not walked. Every path
 * git prints is handed to `leftOut` with its commit, until one is not left
 * out, so a path is left out by what `leftOut` answers of it in that commit
 * alone, and never by a folder above it, as a pathspec would leave it out. None where no such commit is. It throws git's
 * words where either names no commit.
 */
export async function lineCommitsOutside(worktree: string, from: string, to: string, leftOut: LeftOut): Promise<{ commit: string; subject: string }[]> {
  // Under `--first-parent` git prints a merge's paths against its first parent. `--no-show-signature` keeps the check of a signed commit out of the log where the person's git sets `log.showSignature`: its words would stand where a commit opens.
  const printed = await git(worktree, ["log", "-z", "--no-show-signature", "--first-parent", "--reverse", "--no-renames", "--name-status", "--format=%H%x00%s", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES);
  // Each commit prints its hash and its subject, then a status of one letter and a path for each path it changed, the first status after a line break; a hash is never one letter, so it tells where the next commit starts.
  const parts = printed.split("\0");
  const commits: { commit: string; subject: string }[] = [];
  let at = 0;
  while (at < parts.length && parts[at] !== "") {
    const commit = parts[at] ?? "";
    const subject = parts[at + 1] ?? "";
    at += 2;
    let outside = false;
    while (/^\n?[A-Z]$/u.test(parts[at] ?? "")) {
      outside ||= !(await leftOut(parts[at + 1] ?? "", commit));
      at += 2;
    }
    if (outside) commits.push({ commit, subject });
  }
  return commits;
}

/** The oldest of the commits `lineCommitsOutside` gives, or null where it gives none. */
export async function firstCommitOutside(worktree: string, from: string, to: string, leftOut: LeftOut): Promise<{ commit: string; subject: string } | null> {
  return (await lineCommitsOutside(worktree, from, to, leftOut))[0] ?? null;
}

/**
 * The paths at which the trees of two commits differ, each once: what
 * `git diff --name-only` prints for the two, with a file that was moved as
 * both of its paths. It walks no commit between them, so a merge's own
 * changes are among the paths and a change that a later commit took back is
 * not. With `pathspecs`, only the paths git selects by them, handed to it
 * after `--` as written. It throws git's words where either names no commit
 * and where git refuses a pathspec.
 */
export async function pathsBetween(worktree: string, from: string, to: string, pathspecs: readonly string[] = []): Promise<string[]> {
  return nulPaths(await git(worktree, ["diff", "--name-only", "--no-renames", "-z", from, to, ...(pathspecs.length === 0 ? [] : ["--", ...pathspecs])], BRANCH_OUTPUT_BYTES));
}

/**
 * The commits of the branch's own after `from` up to `to`, the oldest first,
 * that change a path outside the folder `folder`, from the worktree's top, or
 * any path where `folder` is null: a
 * merge is none of them, and with `outside`, the base's own commit or more
 * than one commit, the commits each holds are left out, as `pathsOfCommits` leaves them out. A
 * commit whose changes lie in the folder alone is none of them, and neither
 * is one that changes no path. With `naming`, only the commits are given that
 * carry a trailer of one of its keys whose value is its `value`, as git reads
 * a trailer (`trailerValues`). It throws
 * git's words where a name names no commit.
 */
export async function commitsOutside(worktree: string, from: string, to: string, outside: string | readonly string[] | null, folder: string | null, naming: { keys: readonly string[]; value: string } | null = null): Promise<string[]> {
  const trailers = naming === null ? "" : `%x1f%(trailers:${naming.keys.map((key) => `key=${key},`).join("")}valueonly,separator=%x1f)`;
  // `--full-history` keeps git from pruning a side line whose merge left the tree as one parent's, so each commit is read as the walk reads it. `--no-show-signature` keeps the check of a signed commit out of the log where the person's git sets `log.showSignature`: its lines would be read as commits. The pathspec of the whole tree leaves out a commit that changes no path, as the one that excludes a folder does.
  const printed = await git(worktree, ["log", "--no-show-signature", "--full-history", "--no-merges", "--reverse", `--format=%H${trailers}`, `${from}..${to}`, ...[outside ?? []].flat().map((commit) => `^${commit}`), "--", folder === null ? ":(top)" : `:(top,exclude,literal)${folder}`], BRANCH_OUTPUT_BYTES);
  const commits = printed.split("\n").filter((line) => line !== "").map((line) => line.split("\x1f"));
  return commits.filter(([, ...values]) => naming === null || values.some((value) => value.trim() === naming.value)).map(([commit = ""]) => commit);
}

/**
 * The newest commit on `to`'s own line after `from` that is a merge or
 * changes a path `leftOut` does not take: the newest of the commits
 * `lineCommitsOutside` gives and of the merges on that line. A merge is such
 * a commit whatever it brought. It moves the commit `to` last shares with
 * its base and may hold a resolution that `pathsSinceCleared` reads, so an
 * inspection of a commit before it may not hold at `to`, though the merge
 * changed no path against its first parent. Null where no such commit is.
 * It throws git's words where either names no commit.
 */
export async function newestCommitOutside(worktree: string, from: string, to: string, leftOut: LeftOut): Promise<string | null> {
  const newest = (await lineCommitsOutside(worktree, from, to, leftOut)).at(-1)?.commit ?? null;
  const merge = (await git(worktree, ["rev-list", "--first-parent", "--merges", "--max-count=1", `${from}..${to}`])).trim();
  if (merge === "") return newest;
  return newest !== null && (await holdsCommit(worktree, newest, merge)) ? newest : merge;
}

/**
 * Where an inspection lapsed: at a path whose content at the head moved
 * since the cleared commit where a commit of the branch's own changed it or
 * a commit took the change back, to the fork's content or to the base's
 * where the cleared commit changed the path (`head`), or where only a merge's
 * resolution changed it, with the oldest such merge (`resolution`); at a
 * path whose content on the base moved since the cleared commit forked from
 * it and the head does not hold, or at which the head took back work the
 * base gained after the inspection (`base`); at a merge after the cleared
 * commit whose resolution cannot be read, with why (`unread`), which has no
 * path; or at a path the branch changed that may hold the steps of the check
 * `check`, which the base the head stands on names as the one that runs the
 * suite and the base the cleared commit stood on did not (`runner`), which
 * `chain/standing.ts#standingOf` adds and `pathsSinceCleared` does not read.
 */
export type LapsedPath = { path: string; on: "head" | "base" } | { path: string; on: "resolution"; merge: string } | { path: string; on: "runner"; check: string } | { path: null; on: "unread"; merge: string; why: string };

/**
 * What the trees of `cleared` and `to` say against the states each last
 * shared with `base` (`shared-state.ts#sharedState`), at the paths git
 * selects by `pathspecs`, and at every path where none is given. `moved` are
 * the paths at which the two commits differ. `dropped` are the paths whose
 * content on the base moved since `cleared` shared it and that `to` does not
 * hold, though `to` and `cleared` hold one content there: the paths `to`
 * changes against its shared state in git's order, then the ones git's merge
 * of the shared commits conflicts at. `compared` is what the two shared
 * states show: the paths that differ between them (`based`), the paths `to`
 * changes against its own (`still`), the state `cleared` shared (`left`), and
 * the paths at which git's merge of either's shared commits conflicts while
 * the two states differ (`conflicted`). A state's content at such a path is
 * no content the two shared, so the path is read as one the base moved.
 *
 * `compared` is null where either has no shared state. Where `base` names no
 * commit, or git names none that `to` or `cleared` shares with it, `dropped`
 * is empty. Where git could not merge the shared commits of either, `dropped`
 * is read against each of them alone: a path that differs between a commit
 * `cleared` shared and one `to` shares, and between `to` and one it shares.
 * It is empty where both share the same commits.
 */
async function treesSince(worktree: string, cleared: string, to: string, base: string, pathspecs: readonly string[]): Promise<{ moved: string[]; dropped: string[]; compared: { based: Set<string>; still: string[]; left: string; conflicted: string[] } | null }> {
  const moved = await pathsBetween(worktree, cleared, to, pathspecs);
  const held = new Set(moved);
  const fork = await sharedState(worktree, to, base);
  const left = await sharedState(worktree, cleared, base);
  if (fork.state === null || left.state === null) {
    const based = new Set<string>();
    const still = new Set<string>();
    if (!sameShared(fork, left)) {
      for (const shares of fork.commits) {
        for (const path of await pathsBetween(worktree, shares, to, pathspecs)) still.add(path);
        for (const shared of left.commits) for (const path of await pathsBetween(worktree, shared, shares, pathspecs)) based.add(path);
      }
    }
    return { moved, dropped: [...still].filter((path) => !held.has(path) && based.has(path)), compared: null };
  }
  const based = new Set(await pathsBetween(worktree, left.state, fork.state, pathspecs));
  const still = await pathsBetween(worktree, fork.state, to, pathspecs);
  const conflicted = sameShared(fork, left) ? [] : await selectedConflicts(worktree, left, fork, fork.state, pathspecs);
  const doubtful = new Set(conflicted);
  const changed = new Set(still);
  const dropped = [...still, ...fork.conflicts.filter((path) => doubtful.has(path) && !changed.has(path))].filter((path) => !held.has(path) && (based.has(path) || doubtful.has(path)));
  return { moved, dropped, compared: { based, still, left: left.state, conflicted } };
}

/** The paths at which the merges of `left`'s and `fork`'s shared commits conflict, each once, of those git selects by `pathspecs` among the paths of the worktree's index and of the commit `state`. It starts git only where there is a conflict and a pathspec. */
async function selectedConflicts(worktree: string, left: SharedState, fork: SharedState, state: string, pathspecs: readonly string[]): Promise<string[]> {
  const conflicts = [...new Set([...left.conflicts, ...fork.conflicts])];
  if (conflicts.length === 0 || pathspecs.length === 0) return conflicts;
  const selected = new Set(nulPaths(await git(worktree, ["ls-files", "-z", `--with-tree=${state}`, "--", ...pathspecs], BRANCH_OUTPUT_BYTES)));
  return conflicts.filter((path) => selected.has(path));
}

/** Whether a path is the folder's own or below it, as `chain/step.ts#inFolder` reads one. */
function ownPath(folder: string): (path: string) => boolean {
  const top = folder.split("\\").join("/").replace(/\/+$/u, "");
  return (path) => path === top || path.startsWith(`${top}/`);
}

/**
 * What the commits `git rev-list --reverse --parents <to> ^<cleared>
 * ^<base>` lists wrote, the oldest first, as the pull request check reads
 * them (`pr-check/skills/code-review/scripts/chain_check.py#written_since`):
 * `own`, the paths a commit of one parent, or a root commit, changed
 * (`pathsOfCommit`); `resolved`, each path a merge's resolution changed
 * (`merge-resolution.ts#mergeResolution`) with the oldest merge that changed
 * it; and `unread`, each merge whose resolution cannot be read, with why,
 * the oldest first. The commits of the base a merge brought are not listed,
 * and the content git's own merge of them gave is no merge's resolution. It
 * throws git's words where a name is no commit.
 */
async function writtenSince(worktree: string, cleared: string, to: string, base: string): Promise<{ own: Set<string>; resolved: Map<string, string>; unread: { merge: string; why: string }[] }> {
  const own = new Set<string>();
  const resolved = new Map<string, string>();
  const unread: { merge: string; why: string }[] = [];
  const listed = await git(worktree, ["rev-list", "--reverse", "--parents", to, `^${cleared}`, `^${base}`], BRANCH_OUTPUT_BYTES);
  for (const line of listed.split("\n").filter((each) => each !== "")) {
    const [commit = "", ...parents] = line.split(" ");
    if (parents.length < 2) {
      for (const path of await pathsOfCommit(worktree, commit)) own.add(path);
      continue;
    }
    const reading = await mergeResolution(worktree, commit);
    if (reading.why !== null) unread.push({ merge: commit, why: reading.why });
    for (const path of reading.paths) if (!resolved.has(path)) resolved.set(path, commit);
  }
  return { own, resolved, unread };
}

/**
 * Where the inspection of the commit `cleared` lapsed by the commit `to`,
 * read against `base`, a name of the worktree, as the pull request check's
 * inspection arm reads it
 * (`pr-check/skills/code-review/scripts/chain_check.py#since_cleared`):
 * where the content at `to` or the base's moved (`movedSinceCleared`), and
 * then, `on` `base` too, each other path at which `to` took back work the
 * base gained after the inspection (`base-gained.ts#takenFromGained`).
 * `recorded` is the id of the base's commit the inspection's verdict names
 * (`inspection-records.ts#readBaseWord`), and none of those paths is read
 * where it is null, where `base` names no commit, and where the repository
 * does not hold that commit or the base no longer does (`heldCommit`).
 * `named` is the commit `base` names, null where it names none, and git is
 * asked for it where a caller that read it already gives nothing. A path
 * can stand twice, `on` `head` or `on` `resolution` and `on` `base`. It throws
 * git's words where `cleared` or `to` names no commit.
 */
export async function pathsSinceCleared(worktree: string, cleared: string, to: string, base: string, folder: string, recorded: string | null, named?: string | null): Promise<LapsedPath[]> {
  const moved = await movedSinceCleared(worktree, cleared, to, base, folder);
  const now = recorded === null ? null : named === undefined ? await commitNamed(worktree, base) : named;
  // A base that stands where the inspection read it gained nothing.
  if (recorded === null || now === null || now === recorded) return moved;
  const seen = await heldCommit(worktree, recorded, now);
  if (seen === null) return moved;
  const listed = new Set(moved.flatMap(({ path, on }) => (on === "base" ? [path] : [])));
  const taken = await takenFromGained(worktree, { cleared, recorded: seen, head: to, base: now, folder });
  return [...moved, ...taken.filter((path) => !listed.has(path)).map((path): LapsedPath => ({ path, on: "base" }))];
}

/**
 * Where the content at `to` that moved since the commit `cleared`, or the
 * base's content `to` does not hold, lapsed the inspection of `cleared`:
 * first each merge after `cleared` that `writtenSince` lists whose
 * resolution cannot be read (`on` `unread`); then each path `to` still
 * changes against the state it last shared with `base`
 * (`shared-state.ts#sharedState`), in git's order,
 * whose content at `to` moved since `cleared` and that a commit of the
 * branch's own after `cleared` changed (`on` `head`) or else only a merge's
 * resolution changed (`on` `resolution`), or, outside `folder`, a folder
 * from the worktree's top, whose content on the base moved since the state
 * `cleared` last shared with it (`on` `base`); then, in git's order, each
 * path `to` no longer changes whose content at `to` moved since `cleared`
 * and whose content on the base did not move since the state `cleared`
 * last shared with it (`on` `head`): a commit after `cleared`, a merge's
 * resolution among them, took the change there back; and each such path
 * whose content on the base did move, that the pull request changed at
 * `cleared` against the state `cleared` last shared with the base, and
 * that a commit of the branch's own after `cleared` (`on` `head`) or else a
 * merge's resolution (`on` `resolution`) changed: it took the inspected
 * change back to the base's content. A path whose content
 * at `to` git's own merge of the base gave, which no commit of the branch's
 * own and no resolution changed, joins changes the inspection and the
 * base's own pull request cleared, so a merge of the base whose resolution
 * git made lapses nothing. A path at which git's own merge of the shared
 * commits conflicts is read as one whose content on the base moved, where
 * `to` and `cleared` share different commits with `base` (`treesSince`), so a
 * merge that dropped nothing there can be named `on` `base`. Where `base`
 * names no commit, or git names no commit that `to` or `cleared` shares with
 * it, or git cannot merge the commits one of them shares, each path at which
 * the trees of `cleared` and `to` differ is one, `on` `head`, and in the last
 * of these each path outside `folder` that `treesSince` gives as dropped is
 * one too, `on` `base`. The closing records are
 * among the paths, and so is `decisions.md` where only left steps changed in
 * it (`left-steps.ts#lapsesSince`), and the caller leaves them out. It throws git's words
 * where `cleared` or `to` names no commit.
 */
async function movedSinceCleared(worktree: string, cleared: string, to: string, base: string, folder: string): Promise<LapsedPath[]> {
  const { moved, dropped, compared } = await treesSince(worktree, cleared, to, base, []);
  const inFolder = ownPath(folder);
  if (compared === null) return [...moved.map((path): LapsedPath => ({ path, on: "head" })), ...dropped.filter((path) => !inFolder(path)).map((path): LapsedPath => ({ path, on: "base" }))];
  const { based, still, left, conflicted } = compared;
  const { own, resolved, unread } = await writtenSince(worktree, cleared, to, base);
  const held = new Set(moved);
  const kept = new Set(still);
  const unheld = new Set(dropped);
  const lapsed = [...still, ...dropped.filter((path) => !kept.has(path))].flatMap((path): LapsedPath[] => {
    if (held.has(path)) {
      if (own.has(path)) return [{ path, on: "head" }];
      const merge = resolved.get(path);
      return merge === undefined ? [] : [{ path, on: "resolution", merge }];
    }
    return unheld.has(path) && !inFolder(path) ? [{ path, on: "base" }] : [];
  });
  // A path `to` no longer changes against its fork with the base, whose content moved since `cleared`: where the base never moved it, a commit after `cleared`, a merge's resolution among them, took the change there back; where the base moved it too, the head holds the base's content, and the inspection lapses only where the pull request changed the path at `cleared` and a commit of the branch's own or a merge's resolution wrote it since.
  const inspected = new Set([...(await pathsBetween(worktree, left, cleared, [])), ...conflicted]);
  const takenBack = moved.flatMap((path): LapsedPath[] => {
    if (kept.has(path)) return [];
    if (!based.has(path)) return [{ path, on: "head" }];
    if (!inspected.has(path)) return [];
    if (own.has(path)) return [{ path, on: "head" }];
    const merge = resolved.get(path);
    return merge === undefined ? [] : [{ path, on: "resolution", merge }];
  });
  return [...unread.map(({ merge, why }): LapsedPath => ({ path: null, on: "unread", merge, why })), ...lapsed, ...takenBack];
}

/**
 * The paths, outside `folder`, a folder from the worktree's top, at which a
 * merge of `base` after the commit `from` left the commit `to` without the
 * base's content: each path `to` still changes against the state it last
 * shared with `base`, in git's order, whose content at `to` did not move
 * since `from` and whose content on the base moved since the state `from`
 * last shared with it, as `treesSince` reads them, where the shared commits
 * conflict and where git cannot merge them. These are the paths `movedSinceCleared` gives `on`
 * `base` for `from`, read by trees alone. None where `base` names no commit
 * or git names no commit that `to` or `from` shares with it. With
 * `pathspecs`, each tree is compared at the paths git selects by them alone
 * (`pathsBetween`). It throws git's words where `from` or `to` names no
 * commit and where git refuses a pathspec.
 */
export async function pathsDroppedSince(worktree: string, from: string, to: string, base: string, folder: string, pathspecs: readonly string[] = []): Promise<string[]> {
  const inFolder = ownPath(folder);
  return (await treesSince(worktree, from, to, base, pathspecs)).dropped.filter((path) => !inFolder(path));
}

/**
 * What `to` changed against `from`, as `git diff` prints it: the paths, and
 * the diff's text. With `forked` the diff is from the state the two last
 * shared (`sinceFork`), so what `from` gained since is no part of it, and
 * neither is what any commit they share holds. `conflicts` are then the
 * paths at which those commits conflict, each among the paths too, whether
 * or not the diff's text shows a change there, and none without `forked`.
 * With `at`, paths from the worktree's top, the paths and the text are of
 * those alone. It throws git's words where either names no commit.
 */
export async function diffBetween(worktree: string, from: string, to: string, forked: boolean, at: readonly string[] = []): Promise<{ paths: string[]; text: string; conflicts: string[] }> {
  const { range, conflicts: all } = forked ? await sinceFork(worktree, from, to) : { range: [from, to], conflicts: [] };
  const conflicts = at.length === 0 ? all : all.filter((path) => at.includes(path));
  range.push("--", ...at.map((path) => `:(top,literal)${path}`));
  const [paths, text] = await Promise.all([git(worktree, ["diff", "--name-only", "-z", ...range], BRANCH_OUTPUT_BYTES), git(worktree, ["diff", ...range], BRANCH_OUTPUT_BYTES)]);
  return { paths: [...new Set([...nulPaths(paths), ...conflicts])], text, conflicts };
}

/** The paths `to` changed since the state it last shared with `from` (`sinceFork`), each once, in git's order, a file that was moved as both of its paths; then, of `conflicts`, the paths at which the commits they share conflict, each that git named no change at. It throws git's words where either names no commit, and where the two share no commit, which git refuses with exit code 128; the chain and the chain command reach neither, since a chain's base is refused first where it shares no commit with the head (`chain/standing.ts#whyNoBase`). The reader of an inspection at a head (`inspection-state.ts`) asks no such refusal first, and gives git's words to its caller, which logs them. */
export async function pathsSinceFork(worktree: string, from: string, to: string): Promise<{ paths: string[]; conflicts: string[] }> {
  const { range, conflicts } = await sinceFork(worktree, from, to);
  const changed = nulPaths(await git(worktree, ["diff", "--name-only", "--no-renames", "-z", ...range, "--"], BRANCH_OUTPUT_BYTES));
  return { paths: [...new Set([...changed, ...conflicts])], conflicts };
}

/**
 * What `to` changed outside `folder`, a folder from the worktree's top,
 * since the state it last shared with `from` (`sinceFork`): each path with
 * the lines it added and removed, as `git diff --numstat` counts them and a
 * binary file as none, and the diff's text of those paths. A path outside
 * the folder at which the commits they share conflict is among them, with no
 * line where the diff shows no change there. It throws git's words where
 * either names no commit.
 */
export async function changedOutside(worktree: string, from: string, to: string, folder: string): Promise<{ paths: { path: string; added: number; removed: number }[]; text: string }> {
  const { range, conflicts } = await sinceFork(worktree, from, to);
  const args = ["--no-renames", ...range, "--", ".", `:(exclude)${folder}`];
  const [counts, text] = await Promise.all([git(worktree, ["diff", "--numstat", "-z", ...args], BRANCH_OUTPUT_BYTES), git(worktree, ["diff", ...args], BRANCH_OUTPUT_BYTES)]);
  const paths = counts
    .split("\0")
    .filter((row) => row !== "")
    .map((row) => {
      const [added = "", removed = "", path = ""] = row.replace(/^\n+/, "").split("\t");
      return { path, added: Number(added) || 0, removed: Number(removed) || 0 };
    });
  const inFolder = ownPath(folder);
  const counted = new Set(paths.map(({ path }) => path));
  return { paths: [...paths, ...conflicts.filter((path) => !counted.has(path) && !inFolder(path)).map((path) => ({ path, added: 0, removed: 0 }))], text };
}

/** The text of the file at a path, from the worktree's top, as a commit holds it, or null where the commit holds no file there. */
export async function fileAt(worktree: string, commit: string, path: string): Promise<string | null> {
  try {
    return await git(worktree, ["show", `${commit}:${path}`], BRANCH_OUTPUT_BYTES);
  } catch {
    return null;
  }
}

/** The text of the file at a path, as `fileAt` gives it, for a caller a failed read must stop: null only where the commit holds nothing at the path, and git's words thrown where git cannot read the commit. */
export async function fileReadAt(worktree: string, commit: string, path: string): Promise<string | null> {
  if ((await git(worktree, ["ls-tree", "-z", "--name-only", commit, "--", path], BRANCH_OUTPUT_BYTES)) === "") return null;
  return git(worktree, ["show", `${commit}:${path}`], BRANCH_OUTPUT_BYTES);
}

/**
 * The first 12 characters of the id of the blob a path has in a commit, which
 * names the text that stands there and no other: two commits that hold one
 * text give one id, and `git show <id>` prints it while the repository holds
 * it. It throws git's words where the commit holds nothing at the path.
 */
export async function blobIdAt(worktree: string, commit: string, path: string): Promise<string> {
  return (await git(worktree, ["rev-parse", "--verify", `${commit}:${path}`], BRANCH_OUTPUT_BYTES)).trim().slice(0, 12);
}

/** The text of the file at a path, from the worktree's top, as a commit holds it, or null where the commit holds no file there, a folder among what is none: `git show`, which `fileAt` runs, prints a folder's list of names, and `git cat-file blob` refuses a folder. For a path a client names. */
export async function blobAt(worktree: string, commit: string, path: string): Promise<string | null> {
  try {
    return await git(worktree, ["cat-file", "blob", `${commit}:${path}`], BRANCH_OUTPUT_BYTES);
  } catch {
    return null;
  }
}

/** The files a commit holds directly in a folder, and what it holds at each path of `beside`, each by its path from the worktree's top, in git's order. None where the commit holds none of them. It throws git's words where the commit is none. */
export async function filesAt(worktree: string, commit: string, folder: string, ...beside: string[]): Promise<string[]> {
  return nulPaths(await git(worktree, ["ls-tree", "-z", "--name-only", commit, "--", `${folder.replace(/\/+$/u, "")}/`, ...beside], BRANCH_OUTPUT_BYTES));
}
