// What a test file that holds the rule on submodule pointers shares
// (`src/daemon/submodule-pointers.ts`): the examples of what git is told of
// submodules by the command it runs, as arguments alone, so a rule written in
// another language is held to them too, the settings that hide a submodule,
// and a history whose branch moves a pointer after a cleared inspection.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { commitInspection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { rootedBuild } from "./pr-check-cases";
import { git } from "./repositories";

/** What a command is told of submodules: the value of `--ignore-submodules`, or null for no option. */
export type Told = "none" | "untracked" | null;

/** One example: git's own options before the command, the command with its arguments, and what it is told. */
export interface PointerExample {
  before: readonly string[];
  command: readonly [string, ...string[]];
  told: Told;
}

const example = (told: Told, command: readonly [string, ...string[]], before: readonly string[] = []): PointerExample => ({ before, command, told });

const ID = "1".repeat(40);
const OTHER = "2".repeat(40);

/** The examples. The first of each group are commands the daemon runs, and the last are the forms a reading of the arguments could take for another. */
export const POINTER_EXAMPLES: readonly PointerExample[] = [
  // What commits hold, whatever the arguments.
  example("none", ["diff-tree", "--no-commit-id", "--numstat", "-z", "-r", "--root", "--no-renames", ID, "--", ".", ":(exclude,glob)**/test/**"]),
  example("none", ["diff-index", "--cached", "--raw", "-z", "--no-renames", "HEAD"]),
  example("none", ["log", "--format=", "--name-only", "-z", `${ID}..HEAD`, `^${OTHER}`, "--", ":(top)docs"]),
  example("none", ["log", "--reverse", "--name-only", `${ID}..${OTHER}`], ["-c", "core.quotePath=false"]),
  example("none", ["show", "--remerge-diff", "--no-renames", "--format=", "--name-only", "-z", ID], ["-c", "log.showSignature=false", "--literal-pathspecs"]),
  example("none", ["show", "HEAD:agentory/config.json"]),
  // The index against a commit.
  example("none", ["diff", "--cached", "--quiet"]),
  example("none", ["diff", "--cached", "--quiet", "--", "agentory/threads/1-x/routing.md"]),
  example("none", ["diff", "--raw", "--numstat", "-z", "--submodule=short", "--cached", ID, "--"], ["--literal-pathspecs"]),
  example("none", ["diff", "--staged", "HEAD"]),
  // Two commits or trees.
  example("none", ["diff", "--name-only", "-z", ID, OTHER, "--"]),
  example("none", ["diff", "-U0", ID, OTHER, "--", "sub"]),
  example("none", ["diff", "--no-renames", `${ID}...HEAD`, "--", "."]),
  example("none", ["diff", "main..feature"]),
  example("none", ["diff", "HEAD:docs/a.md", "HEAD:docs/b.md"]),
  // A commit against the worktree: one revision, whatever it looks like and whatever follows `--`.
  example("untracked", ["diff", "--raw", "--no-renames", "-z", ID, "--"], ["--literal-pathspecs"]),
  example("untracked", ["diff", "--raw", ID, "--", "docs/", "src/"]),
  example("untracked", ["diff", "HEAD", "--", "HEAD", "..", "main..feature", "--cached", "--no-index", "--ignore-submodules"]),
  example("untracked", ["diff", "docs/aicd.md", "--"]),
  // The worktree against the index: no revision, whatever follows `--`.
  example(null, ["diff", "--raw", "-z", "-2", "--"], ["--literal-pathspecs"]),
  example(null, ["diff", "-U3", "-2", "--", "sub"], ["--literal-pathspecs"]),
  example(null, ["diff", "--", "HEAD", "main..feature"]),
  example(null, ["diff", "--name-only", "--diff-filter=U"], ["-c", "core.quotePath=false"]),
  // An option's value in the next argument is no revision, and one written against it takes none.
  example(null, ["diff", "-S", "main..feature", "--stat-width", "80", "--output", "a..b"]),
  example("untracked", ["diff", "-G", "owl", "--diff-filter", "AM", "-O", "order", "HEAD"]),
  example("none", ["diff", "-Sowl", "--src-prefix=a/", "-M", ID, OTHER]),
  example("untracked", ["diff", "-U", "HEAD"]),
  // Two files outside git.
  example(null, ["diff", "--no-index", "one.txt", "two.txt"]),
  example(null, ["diff", "--no-index", "--", "one.txt", "two.txt"]),
  // A command that carries the option already.
  example(null, ["diff-tree", "-r", "--ignore-submodules=dirty", ID, OTHER]),
  example(null, ["show", "--remerge-diff", "--ignore-submodules", ID]),
  // Git's own options with a value that looks like a command, and every other command.
  example("none", ["diff", ID, OTHER], ["-C", "log", "--git-dir", "show", "--no-optional-locks"]),
  example(null, ["status", "--porcelain=v2", "-z"], ["-C", "diff"]),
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

/** The arguments git is started with for an example: the option directly after the command's name. */
export const startedWith = ({ before, command: [name, ...rest], told }: PointerExample): string[] => [...before, name, ...(told === null ? [] : [`--ignore-submodules=${told}`]), ...rest];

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
