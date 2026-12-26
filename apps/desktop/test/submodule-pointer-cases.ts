// What a test file that holds the rule on submodule pointers shares
// (`src/daemon/submodule-pointers.ts`): the examples of what git is told of
// submodules by the command it runs, as arguments alone, with what the pull
// request check, which holds a rule of its own, tells the same command; the
// settings that hide a submodule; a history whose branch moves a pointer
// after a cleared inspection; and a checked out submodule whose configuration
// names a program.
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commitInspection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { cleanups, rootedBuild } from "./pr-check-cases";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** What a command is told of submodules: the value of `--ignore-submodules`, or null for no option. */
type Told = "none" | "untracked" | "dirty" | null;

/** One example: git's own options before the command, the command with its arguments, what the daemon tells it, whether the daemon tells it `--submodule=short` too, and what the pull request check tells it. */
interface PointerExample {
  before: readonly string[];
  command: readonly [string, ...string[]];
  told: Told;
  short: boolean;
  checked: Told;
}

/** An example. The check, whose `git` reads no worktree a role session writes, tells what compares with the worktree otherwise, as `checked` gives it, and every other command as the daemon does. */
const example = (told: Told, command: readonly [string, ...string[]], before: readonly string[] = [], checked: Told = told, short = told !== null && command[0] === "diff"): PointerExample => ({ before, command, told, short, checked });
/** An example of a command that compares with the worktree, which the daemon tells `dirty`. */
const worktree = (checked: Told, command: readonly [string, ...string[]], before: readonly string[] = [], short = command[0] === "diff"): PointerExample => example("dirty", command, before, checked, short);

const ID = "1".repeat(40);
const OTHER = "2".repeat(40);

/** The examples, in groups by what the command is told: commands the daemon runs, and forms a reading of the arguments could take for another. */
export const POINTER_EXAMPLES: readonly PointerExample[] = [
  // What commits hold, whatever the arguments.
  example("none", ["diff-tree", "--no-commit-id", "--numstat", "-z", "-r", "--root", "--no-renames", ID, "--", ".", ":(exclude,glob)**/test/**"]),
  example("none", ["diff-index", "--cached", "--raw", "-z", "--no-renames", "HEAD"]),
  example("none", ["log", "--format=", "--name-only", "-z", `${ID}..HEAD`, `^${OTHER}`, "--", ":(top)docs"]),
  example("none", ["log", "--reverse", "--name-only", `${ID}..${OTHER}`], ["-c", "core.quotePath=false"]),
  example("none", ["show", "--remerge-diff", "--no-renames", "--format=", "--name-only", "-z", ID], ["-c", "log.showSignature=false", "--literal-pathspecs"], "none", true),
  example("none", ["show", "HEAD:agentory/config.json"]),
  example("none", ["show", "--format=%H: %s", ID], [], "none", true),
  example("none", ["log", "--format=", "-p", "--reverse", `${ID}..HEAD`, "--", "a:b"], [], "none", true),
  // The index against a commit.
  example("none", ["diff", "--cached", "--quiet"]),
  example("none", ["diff", "--cached", "--quiet", "--", "agentory/threads/1-x/routing.md"]),
  example("none", ["diff", "--raw", "--numstat", "-z", "--submodule=short", "--cached", ID, "--"], ["--literal-pathspecs"], "none", false),
  example("none", ["diff", "--staged", "HEAD"]),
  // Two commits or trees.
  example("none", ["diff", "--name-only", "-z", ID, OTHER, "--"]),
  example("none", ["diff", "-U0", ID, OTHER, "--", "sub"]),
  example("none", ["diff", "--no-renames", `${ID}...HEAD`, "--", "."]),
  example("none", ["diff", "main..feature"]),
  example("none", ["diff", "HEAD:docs/a.md", "HEAD:docs/b.md"]),
  // A commit against the worktree: one revision, whatever it looks like and whatever follows `--`.
  worktree("untracked", ["diff", "--raw", "--no-renames", "-z", ID, "--"], ["--literal-pathspecs"]),
  worktree("untracked", ["diff", "--raw", ID, "--", "docs/", "src/"]),
  worktree("untracked", ["diff", "HEAD", "--", "HEAD", "..", "main..feature", "--cached", "--no-index", "--ignore-submodules"]),
  worktree("untracked", ["diff", "docs/aicd.md", "--"]),
  // The worktree against the index: no revision, whatever follows `--`.
  worktree(null, ["diff", "--raw", "-z", "-2", "--"], ["--literal-pathspecs"]),
  worktree(null, ["diff", "-U3", "-2", "--", "sub"], ["--literal-pathspecs"]),
  worktree(null, ["diff", "--", "HEAD", "main..feature"]),
  worktree(null, ["diff", "--name-only", "--diff-filter=U"], ["-c", "core.quotePath=false"]),
  worktree(null, ["diff-files", "--raw", "-z"]),
  worktree("none", ["diff-index", "--raw", "-z", "HEAD", "--", "--cached"]),
  worktree(null, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--", "--ignore-submodules=none"], ["--no-optional-locks"]),
  // An option's value in the next argument is no revision, and one written against it takes none.
  worktree(null, ["diff", "-S", "main..feature", "--stat-width", "80", "--output", "a..b"]),
  worktree("untracked", ["diff", "-G", "owl", "--diff-filter", "AM", "-O", "order", "HEAD"]),
  example("none", ["diff", "-Sowl", "--src-prefix=a/", "-M", ID, OTHER]),
  worktree("untracked", ["diff", "-U", "HEAD"]),
  // Two files outside git.
  example(null, ["diff", "--no-index", "one.txt", "two.txt"]),
  example(null, ["diff", "--no-index", "--", "one.txt", "two.txt"]),
  // A command that carries an option already is not given that one: a read that has to look inside a submodule among them.
  example(null, ["diff-tree", "-r", "--ignore-submodules=dirty", ID, OTHER]),
  example(null, ["show", "--remerge-diff", "--ignore-submodules", ID], [], null, true),
  example(null, ["status", "--ignore-submodules=none", "--porcelain=v1", "-z"], ["--no-optional-locks"]),
  worktree("untracked", ["diff", "--submodule=log", "HEAD"], [], false),
  // Git's own options with a value that looks like a command, and every other command.
  example("none", ["diff", ID, OTHER], ["-C", "log", "--git-dir", "show", "--no-optional-locks"]),
  worktree(null, ["status", "--porcelain=v2", "-z"], ["-C", "diff"]),
  example(null, ["merge-tree", "--write-tree", "--name-only", ID, OTHER]),
  example(null, ["ls-files", "-u", "-z"]),
  example(null, ["rev-list", "--reverse", `${ID}..${OTHER}`]),
  example(null, ["commit", "-m", "diff"]),
  example(null, ["stash", "show", ID]),
  example(null, ["reset", "--quiet", "HEAD", "--", "sub"]),
  example(null, ["worktree", "add", "log"]),
  example(null, ["--version"]),
];

/** The arguments an example gives git. */
export const givenOf = ({ before, command }: PointerExample): string[] => [...before, ...command];

/** The command an example runs, with `--ignore-submodules` directly after its name and `--submodule=short` at the end of what stands before `--`. */
function startedAs({ before, command: [name, ...rest] }: PointerExample, told: Told, short: boolean): string[] {
  const paths = rest.indexOf("--");
  const own = paths === -1 ? rest : rest.slice(0, paths);
  return [...before, name, ...(told === null ? [] : [`--ignore-submodules=${told}`]), ...own, ...(short ? ["--submodule=short"] : []), ...rest.slice(own.length)];
}

/** The arguments the daemon starts git with for an example: the options in their places. */
export const startedWith = (of: PointerExample): string[] => startedAs(of, of.told, of.short);

/** The arguments the pull request check starts git with for an example. */
export const checkStartsWith = (of: PointerExample): string[] => startedAs(of, of.checked, false);

/** The submodule's path in the cases' repositories. */
export const SUB = "sub";

/** Each setting that hides a submodule, and none: `git's configuration` is `diff.ignoreSubmodules=all`, and `.gitmodules` the line `ignore = all` there. */
export const SETTINGS = ["no setting", "git's configuration", ".gitmodules"] as const;
export type Setting = (typeof SETTINGS)[number];

/** Has the index name `commit` as the submodule, whose folder stands empty where no submodule is checked out, as in a clone that fetched none. */
export function pointerAt(repo: string, commit: string): void {
  mkdirSync(join(repo, SUB), { recursive: true });
  git(repo, "update-index", "--add", "--cacheinfo", `160000,${commit},${SUB}`);
}

/** Has git leave the submodule out by the setting. The line of `.gitmodules` is written and not committed. */
export function hide(repo: string, setting: Setting): void {
  if (setting === "git's configuration") git(repo, "config", "diff.ignoreSubmodules", "all");
  if (setting === ".gitmodules") git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.ignore`, "all");
}

/** Writes and commits on `main` a records root and the submodule at a first commit, under the setting, and checks out the branch `feature` from there with a file of its own committed. Gives the commit of `main`. */
export function withPointer(setting: Setting): { base: string; repo: string; main: string } {
  const made = rootedBuild();
  const { repo } = made;
  git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.path`, SUB);
  git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.url`, "../lib.git");
  hide(repo, setting);
  pointerAt(repo, ID);
  const main = commitAll(repo, "chore: a submodule");
  git(repo, "checkout", "--quiet", "-b", "feature");
  write(repo, "own.txt", "The branch's own\n");
  commitAll(repo, "feat: the branch's own file");
  return { ...made, main };
}

/** Commits on the checked-out branch another commit for the submodule and nothing else, and gives the branch's commit. */
export function movePointer(repo: string, to = OTHER): string {
  pointerAt(repo, to);
  git(repo, "commit", "--quiet", "-m", "chore: move the submodule");
  return git(repo, "rev-parse", "HEAD").trim();
}

/** The branch of `withPointer` cleared by an inspection in the work item `1-x`, with the cleared commit. `movePointer` then lapses that inspection. */
export function inspectedPointer(setting: Setting): { base: string; repo: string; main: string; cleared: string } {
  const made = withPointer(setting);
  return { ...made, cleared: commitInspection(made.repo, { workItem: "1-x", branch: "feature", base: made.main, against: `main@${made.main}` }) };
}

/**
 * The branch `feature` of a repository whose submodule is checked out at the
 * commit its pointer names, on a branch that changed nothing, and whose
 * `.gitmodules` sets `ignore = none`.
 */
export function checkedOut(): { repo: string; main: string } {
  const [lib, made] = [temporaryRepository("lib"), temporaryRepository()];
  cleanups.push(lib.remove, made.remove);
  const { repo } = made;
  git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", lib.repo, SUB);
  git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.ignore`, "none");
  const main = commitAll(repo, "chore: a submodule");
  git(repo, "checkout", "--quiet", "-b", "feature");
  return { repo, main };
}

/**
 * Has the configuration of the checked out submodule name a program where git
 * asks for changed files and where it prints a diff, as a role session's
 * command could, and gives whether git has run it since the last ask.
 */
export function planted(repo: string): () => boolean {
  const folder = mkdtempSync(join(tmpdir(), "owlery-planted-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const ran = join(folder, "ran");
  const program = standIn(join(folder, "program"), `: > '${ran}'`);
  for (const key of ["core.fsmonitor", "diff.external"]) git(join(repo, SUB), "config", key, program);
  rmSync(ran, { force: true });
  return () => {
    const has = existsSync(ran);
    rmSync(ran, { force: true });
    return has;
  };
}
