// What the daemon's git is told of submodules, so that a submodule pointer a
// commit or the index moved is named whatever the settings say (#783). Git
// leaves such a pointer out of what it prints under `diff.ignoreSubmodules` of
// its configuration and under `ignore` of `.gitmodules`. A branch can write
// the second itself, and only a setting that names the submodule undoes it, so
// a command that prints such a move is given the option `--ignore-submodules`,
// which stands over both.
//
// The rule stands here alone in the daemon, and two starts of git apply it
// (`bounded-git.ts#start` and `release-close-github.ts#releaseGit`), so no
// caller has to pass the option. A git whose output says what changed starts
// through one of the two. By the command git runs:
//
// - `diff-tree`, `diff-index`, `log` and `show`: `none`.
// - `diff` with `--cached` or `--staged`, two revisions, or a range with
//   `..`: `none`. It compares what commits and the index hold.
// - `diff` with one revision: `untracked`, git's own default. It compares a
//   commit with the worktree, and `none` would name a submodule that only
//   holds an untracked file.
// - `diff` with no revision, `diff --no-index`, and every other command:
//   nothing. What the worktree alone holds stays under the person's setting.
//
// The option stands directly after the command's name. Git's own options
// before the name are passed over, each with its value. A command that
// carries the option already is left as it is. Every argument of a `diff`
// that is no option, no option's value and stands before `--` is read as a
// revision, so a caller puts `--` before its paths.
// `test/submodule-pointer-cases.ts` holds examples of each form.

/** Git's own options, before the command's name, that take the next argument as their value. */
const GIT_VALUED = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env", "--attr-source"]);

/** The options of `git diff` that take the next argument as their value, where it is not written against them: those `git diff --git-completion-helper` ends with `=`, and those of one letter. */
const DIFF_VALUED = new Set([
  "-G", "-I", "-O", "-S", "-l", "--anchored", "--color-moved-ws", "--diff-algorithm", "--diff-filter", "--dst-prefix", "--find-object", "--ignore-matching-lines",
  "--inter-hunk-context", "--line-prefix", "--max-depth", "--output", "--output-indicator-context", "--output-indicator-new", "--output-indicator-old", "--rotate-to",
  "--skip-to", "--src-prefix", "--stat-count", "--stat-graph-width", "--stat-name-width", "--stat-width", "--word-diff-regex", "--ws-error-highlight",
]);

/** The commands that print what commits, or the index against one, changed, whatever their arguments. */
const COMMITTED = new Set(["diff-tree", "diff-index", "log", "show"]);

/** Where the command's name stands in a git's arguments, past git's own options and their values. */
export function commandAt(args: readonly string[]): number {
  let at = 0;
  while (args[at]?.startsWith("-") === true) at += GIT_VALUED.has(args[at] ?? "") ? 2 : 1;
  return at;
}

/** The value of `--ignore-submodules` for a `diff` with the arguments `own` before `--`, or null for none. */
function ofDiff(own: readonly string[]): "none" | "untracked" | null {
  const revisions: string[] = [];
  let cached = false;
  for (let at = 0; at < own.length; at++) {
    const arg = own[at] ?? "";
    if (arg === "--no-index") return null;
    if (arg === "--cached" || arg === "--staged") cached = true;
    else if (DIFF_VALUED.has(arg)) at++;
    else if (!arg.startsWith("-")) revisions.push(arg);
  }
  if (cached || revisions.length > 1 || revisions.some((revision) => revision.includes(".."))) return "none";
  return revisions.length === 1 ? "untracked" : null;
}

/** A git's arguments with the option on submodules its command takes by the rule above, as a list of its own. */
export function namingPointers(args: readonly string[]): string[] {
  const after = commandAt(args) + 1;
  const command = args[after - 1] ?? "";
  const end = args.indexOf("--", after);
  const own = args.slice(after, end === -1 ? undefined : end);
  const carried = own.some((arg) => arg === "--ignore-submodules" || arg.startsWith("--ignore-submodules="));
  const value = carried ? null : COMMITTED.has(command) ? "none" : command === "diff" ? ofDiff(own) : null;
  return value === null ? [...args] : [...args.slice(0, after), `--ignore-submodules=${value}`, ...args.slice(after)];
}
