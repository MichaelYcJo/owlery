// What the daemon's git is told of submodules, for two reasons.
//
// A submodule whose commit moved is named whatever the settings say (#783).
// Git leaves such a move out of what it prints under `diff.ignoreSubmodules`
// of its configuration and under `ignore` of `.gitmodules`. A branch can write
// the second itself, and only a setting that names the submodule undoes it, so
// a command that prints such a move is given the option `--ignore-submodules`,
// which stands over both.
//
// And a read enters no submodule (#470). To say whether a submodule's files
// changed, git runs a `git status` inside it, which runs what that
// submodule's configuration names, `core.fsmonitor` among it, and a role
// session's command can have made that submodule. The daemon reads a worktree
// while a session works in it. So a command that compares with the worktree
// is told `dirty`, under which git compares the commit a submodule stands at
// and starts nothing in it. What changed inside a submodule is read apart, for
// a delete's loss, the Changes tab's source `unstaged`, the marks of the Files
// tab and the paths no commit holds (`commit-reads.ts#uncommittedPaths`), by
// `submodule-look.ts`, whose git reads a configuration Owlery writes in the
// place of the submodule's. Any other read told `dirty`, that of
// `chain-command-drops.ts#unstagedOf` among them, names no submodule whose
// files alone changed. `diff.submodule=diff` of the person's
// configuration has a command that prints a patch run a `git diff` inside each
// submodule that moved, so a `diff`, a `log` told to print patches and a
// `show` of a commit are told `--submodule=short`, git's own default.
//
// The rule stands here alone in the daemon. The starts of git that apply it
// are `bounded-git.ts#start`, `release-close-github.ts#releaseGit` and
// `chain-command-drops.ts#unstagedOf`, so no caller has to pass the option. A
// git whose output says what changed starts through one of them. By the
// command git runs:
//
// - `diff-tree`, `log`, `show`, and `diff-index` with `--cached`: `none`.
// - `diff` with `--cached` or `--staged`, two revisions, or a range with
//   `..`: `none`. It compares what commits and the index hold, and enters no
//   submodule.
// - `status`, `diff-files`, and every other `diff` and `diff-index`: `dirty`.
// - `diff --no-index`, and every other command: nothing. Among them are
//   commands that enter a submodule and take no such option: `add` of a
//   submodule's path or of all, `rm` of one, and `merge`, which starts a
//   `git stash create`. Their callers ask `planted-gitlinks-kept.ts#whyNoGit`
//   before them, by `CommitBounds.holds` or by themselves. The snapshot of a
//   turn asks nothing, since its `add` leaves each gitlink out
//   (`worktree-snapshot.ts`), and the restore of an archive asks nothing, since
//   no stage worked in the folder it makes (`worktree-archive.ts`).
//
// `--ignore-submodules` stands directly after the command's name, and
// `--submodule` after the command's other options and revisions, before `--`.
// Git's own options before the name are passed over, each with its value. A
// command that carries one of the two options already is not given that one,
// so a read that has git look inside a submodule says so itself
// (`worktree-archive.ts#contentOf`). Every argument of a `diff` that is no
// option, no option's value and stands before `--` is read as a revision, so a
// caller puts `--` before its paths.
// `test/submodule-pointer-cases.ts` holds examples of each form.

/** Git's own options, before the command's name, that take the next argument as their value. */
const GIT_VALUED = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env", "--attr-source"]);

/** The options of `git diff` that take the next argument as their value, where it is not written against them: those `git diff --git-completion-helper` ends with `=`, and those of one letter. */
const DIFF_VALUED = new Set([
  "-G", "-I", "-O", "-S", "-l", "--anchored", "--color-moved-ws", "--diff-algorithm", "--diff-filter", "--dst-prefix", "--find-object", "--ignore-matching-lines",
  "--inter-hunk-context", "--line-prefix", "--max-depth", "--output", "--output-indicator-context", "--output-indicator-new", "--output-indicator-old", "--rotate-to",
  "--skip-to", "--src-prefix", "--stat-count", "--stat-graph-width", "--stat-name-width", "--stat-width", "--word-diff-regex", "--ws-error-highlight",
]);

/** The commands that print what commits changed, whatever their arguments. */
const COMMITTED = new Set(["diff-tree", "log", "show"]);

/** Whether a command with the arguments `own` before `--` can print a patch, in the form `diff.submodule` names: a `diff`, a `log` told to, and a `show` that names no file of a commit as `<commit>:<path>`. */
function printsPatch(command: string, own: readonly string[]): boolean {
  if (command === "log") return own.some((arg) => arg === "-p" || arg === "-u" || arg === "--patch");
  if (command === "show") return !own.some((arg) => !arg.startsWith("-") && arg.includes(":"));
  return command === "diff" && !own.includes("--no-index");
}

/** Where the command's name stands in a git's arguments, past git's own options and their values. */
export function commandAt(args: readonly string[]): number {
  let at = 0;
  while (args[at]?.startsWith("-") === true) at += GIT_VALUED.has(args[at] ?? "") ? 2 : 1;
  return at;
}

/** The value of `--ignore-submodules` for a `diff` with the arguments `own` before `--`, or null for none. */
function ofDiff(own: readonly string[]): "none" | "dirty" | null {
  const revisions: string[] = [];
  let cached = false;
  for (let at = 0; at < own.length; at++) {
    const arg = own[at] ?? "";
    if (arg === "--no-index") return null;
    if (arg === "--cached" || arg === "--staged") cached = true;
    else if (DIFF_VALUED.has(arg)) at++;
    else if (!arg.startsWith("-")) revisions.push(arg);
  }
  return cached || revisions.length > 1 || revisions.some((revision) => revision.includes("..")) ? "none" : "dirty";
}

/** The value of `--ignore-submodules` for a command with the arguments `own` before `--`, or null for none. */
function toldOf(command: string, own: readonly string[]): "none" | "dirty" | null {
  if (command === "diff") return ofDiff(own);
  if (COMMITTED.has(command) || (command === "diff-index" && own.includes("--cached"))) return "none";
  return ["status", "diff-files", "diff-index"].includes(command) ? "dirty" : null;
}

/** A git's arguments with the options on submodules its command takes by the rule above, as a list of its own. */
export function namingPointers(args: readonly string[]): string[] {
  const after = commandAt(args) + 1;
  const command = args[after - 1] ?? "";
  const end = args.indexOf("--", after);
  const own = args.slice(after, end === -1 ? undefined : end);
  const carries = (option: string): boolean => own.some((arg) => arg === option || arg.startsWith(`${option}=`));
  const value = toldOf(command, own);
  const told = value === null || carries("--ignore-submodules") ? [] : [`--ignore-submodules=${value}`];
  const short = printsPatch(command, own) && !carries("--submodule") ? ["--submodule=short"] : [];
  return [...args.slice(0, after), ...told, ...own, ...short, ...args.slice(after + own.length)];
}
