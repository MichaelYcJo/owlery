"""The argv of a git command whose output a script parses, read the same
under any person's or repository's git configuration.

**This module is the one place that holds what a script reads of git against
a configuration: the keys that reshape it, with the subcommands they reshape,
and the rule on submodules below, which takes an option.** A configuration can put
text into the fields a script parses, take a commit's paths out of a
listing, or follow a path into another path's history. `argv` sets each key
measured to do that with `-c`, which outranks every configuration file and
`GIT_CONFIG_COUNT`; a git that does not know a key ignores it. Each key, and
what it changes where a person or a repository sets it otherwise:

  log.showSignature          a signed commit's verification is printed before
                             its fields in `log`
  log.showRoot               the root commit's paths are left out of `log`
  log.follow                 a `log` of one path follows a rename into
                             another path's commits
  i18n.logOutputEncoding     `log` re-encodes subjects and bodies into another
                             encoding
  status.showUntrackedFiles  `status --porcelain` leaves untracked paths out

`KEYS` holds the value each is held at, git's own default. So the
subcommands these keys change are `log` and `status`. `core.quotePath` is not
set: a script that takes a path out of output git quotes under it asks for
the path with `-z`, which quotes none.

**A submodule pointer a commit or the index moved is named whatever the
settings say.** Git leaves it out of what it prints under
`diff.ignoreSubmodules` and under `ignore` of `.gitmodules`. A branch can
write the second itself, and it stands over the first, so only a key that
names the submodule undoes it. `argv` gives the option
`--ignore-submodules`, which stands over both, directly after the
subcommand's name:

  diff-tree, diff-index,     `none`
  log, show
  diff with `--cached` or    `none`: it compares what commits and the index
  `--staged`, with two       hold
  revisions, or with a
  range with `..`
  diff with one revision     `untracked`, git's own default: it compares a
                             commit with the worktree, and `none` would name
                             a submodule that only holds an untracked file
  diff with no revision,     nothing
  diff --no-index, and
  every other subcommand

Git's own options before the subcommand's name are passed over, each with its
value. A command that carries the option already is left as it is. Every
argument of a `diff` that is no option, no option's value and stands before
`--` is read as a revision, so a caller puts `--` before its paths. Owlery's
daemon holds the same rule for what commits and the index hold, and another
for what compares with the worktree, where a role session writes while it
reads (`apps/desktop/src/daemon/submodule-pointers.ts`). The examples of
`apps/desktop/test/submodule-pointer-cases.ts` hold each to its own.

Every git command of a script under `lib/`, `skills/` or `.github/scripts/`
whose output a key or the rule changes is built by `argv`. A key, a
subcommand or an option found later to change a reading is added here and
nowhere else.

Two helpers spell a path the way git does and back: `git_path` turns a
path built by `os.path` into git's `/`-joined form, and `under_root` turns
a `/`-joined repository-relative path into the disk's.
"""

import os

KEYS = (
    ("log.showSignature", "false"),
    ("log.showRoot", "true"),
    ("log.follow", "false"),
    ("i18n.logOutputEncoding", "UTF-8"),
    ("status.showUntrackedFiles", "normal"),
)

# Git's own options, before the subcommand's name, that take the next
# argument as their value.
GIT_VALUED = frozenset(
    (
        "-C",
        "-c",
        "--git-dir",
        "--work-tree",
        "--namespace",
        "--config-env",
        "--attr-source",
    )
)

# The options of `git diff` that take the next argument as their value, where
# it is not written against them: those `git diff --git-completion-helper`
# ends with `=`, and those of one letter.
DIFF_VALUED = frozenset(
    (
        "-G",
        "-I",
        "-O",
        "-S",
        "-l",
        "--anchored",
        "--color-moved-ws",
        "--diff-algorithm",
        "--diff-filter",
        "--dst-prefix",
        "--find-object",
        "--ignore-matching-lines",
        "--inter-hunk-context",
        "--line-prefix",
        "--max-depth",
        "--output",
        "--output-indicator-context",
        "--output-indicator-new",
        "--output-indicator-old",
        "--rotate-to",
        "--skip-to",
        "--src-prefix",
        "--stat-count",
        "--stat-graph-width",
        "--stat-name-width",
        "--stat-width",
        "--word-diff-regex",
        "--ws-error-highlight",
    )
)

# The subcommands that print what commits, or the index against one, changed,
# whatever their arguments.
COMMITTED = frozenset(("diff-tree", "diff-index", "log", "show"))

SUBMODULES = "--ignore-submodules"


def _of_diff(own):
    """The value of `--ignore-submodules` for a `diff` with the arguments OWN
    before `--`, or None for no option."""
    revisions, cached = [], False
    rest = iter(own)
    for arg in rest:
        if arg == "--no-index":
            return None
        if arg in ("--cached", "--staged"):
            cached = True
        elif arg in DIFF_VALUED:
            next(rest, None)
        elif not arg.startswith("-"):
            revisions.append(arg)
    if cached or len(revisions) > 1 or any(".." in name for name in revisions):
        return "none"
    return "untracked" if revisions else None


def _naming_pointers(args):
    """ARGS, a git's arguments, with the option on submodules its subcommand
    takes by the module docstring's rule."""
    at = 0
    while at < len(args) and args[at].startswith("-"):
        at += 2 if args[at] in GIT_VALUED else 1
    if at >= len(args):
        return list(args)
    command, own = args[at], args[at + 1 :]
    if "--" in own:
        own = own[: own.index("--")]
    if any(arg == SUBMODULES or arg.startswith(f"{SUBMODULES}=") for arg in own):
        value = None
    elif command in COMMITTED:
        value = "none"
    else:
        value = _of_diff(own) if command == "diff" else None
    option = [] if value is None else [f"{SUBMODULES}={value}"]
    return [*args[: at + 1], *option, *args[at + 1 :]]


def argv(*args):
    """`["git", "-c", "<key>=<value>", ..., *args]`, one `-c` for each of
    `KEYS`, and in ARGS the option on submodules the module docstring's rule
    gives."""
    held = []
    for key, value in KEYS:
        held += ["-c", f"{key}={value}"]
    return ["git", *held, *_naming_pointers(args)]


def git_path(path):
    r"""`path` as git spells it: forward slashes, whatever `os.sep` is here.

    Each caller builds a repo-relative path by `os.path.relpath` and then
    reads it beside what git prints or hands it to a reader of git's paths:
    `unverified_check.py#repo_relative`'s answer is matched against the
    `Reference specs` key, `chain_check.py#tree_at` lists a directory on
    disk in the form `ls-tree` lists it at a ref, and
    `lib/console.py#annotate` names a file to GitHub. git answers and accepts `/`
    on every platform, so on Windows a path built by `os.sep` would match
    none of them: `threads\x\gaps.md` against `threads/x/gaps.md`.

    A no-op where `os.sep` already is `/`, rather than branching on `os.name`:
    the substitution has to be on the path Linux CI runs, or the Windows half
    is proven by nothing. It also must not run there — a backslash is a legal
    character in a POSIX filename, and rewriting it would corrupt a real name.
    """
    return path if os.sep == "/" else path.replace(os.sep, "/")


def under_root(root, rel):
    """The disk path of a `/`-joined repository-relative path."""
    return os.path.join(root, *rel.split("/"))
