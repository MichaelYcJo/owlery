"""What a merge commit's resolution changed: the paths where the committed
result differs from git's own merge of its two parents, or why that cannot
be read.

`skills/code-review/scripts/chain_check.py#moved_since` reads this
module's answer for each merge commit after a cleared inspection's commit,
and Owlery's daemon reads the same answer for the same commit
(`apps/desktop/src/daemon/merge-resolution.ts`).

git's own merge is the one the git running the command makes, under the
configuration that git reads. The pull request's runner holds no person's
global configuration, so a conflict that a merge driver named in
`.gitattributes` and defined only in a person's configuration resolved is
listed there as a path the resolution changed. The daemon runs its commands
with no global and no system configuration, and with no attributes file
but the repository's own and one its configuration names, for the same
reading.

`read` judges one commit:

- a commit of exactly two parents for which the command exits 0 changed
  the paths the command prints, and none where it prints nothing, as for a
  merge git made with no conflict;
- a commit of any other count of parents cannot be read. git remerges a
  merge of two parents alone, and for one of more it exits 0 and prints a
  warning in place of a listing, so the parents are taken from git's own
  listing of the commit (`PARENTS`) and no word of that warning is read;
- a commit for which the command, or the listing of its parents, exits
  non-zero cannot be read, and the reason is the first line git wrote to
  stderr. A git older than 2.36, which does not know `--remerge-diff`,
  answers so for every merge.

What a commit that cannot be read counts as is its reader's: the
inspection's reader counts it as one whose resolution changed a path
outside the work item's directory. Each git command is built by
`lib/gitcmd.py#argv`. The reading writes nothing to the tree or to a ref.

The module started from AgenticSeal 0.47.1's `lib/merge_resolution.py`
(`README.md` *Where the files come from*).

Standard library only, and Python 3.9 syntax; it imports `gitcmd` beside
it.
"""

import collections
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitcmd

# The command that prints each path where a merge commit differs from git's
# own merge of its parents, with the merge after it. `--ignore-submodules=none`
# keeps a moved submodule pointer in the listing, and `--no-renames` has a file
# the resolution moved be both of its paths, whatever `diff.renames` says.
COMMAND = (
    "show",
    "--remerge-diff",
    "--ignore-submodules=none",
    "--no-renames",
    "--format=",
    "--name-only",
)
# The option the reading adds to `COMMAND`: each path ends in a NUL, and git
# quotes none.
SEPARATED = "-z"
# The command that prints a commit followed by its parents, on one line.
PARENTS = ("rev-list", "--no-walk", "--parents")

# One reading, as `read` gives it: the `paths` the resolution changed, in
# the order git prints them, and `why` it cannot be read, else None.
Reading = collections.namedtuple("Reading", "paths why")

# Why a commit of other than two parents cannot be read.
PARENT_COUNT = (
    "it has {count} parent{s}, and git reads the resolution of a merge of two "
    "parents alone"
)
# Why a command that exited non-zero and wrote nothing to stderr cannot be
# read.
EXITED = "`git {command}` exited {code}"


def _run(root, *args):
    """The completed `git -C ROOT <args>`, built by `gitcmd.argv`."""
    return subprocess.run(
        gitcmd.argv("-C", root, *args),
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    )


def _failed(done, command):
    """The first line git wrote to stderr in DONE, the completed COMMAND,
    or `EXITED` where it wrote none."""
    first = (done.stderr or "").strip().split("\n", 1)[0].strip()
    return first or EXITED.format(command=" ".join(command), code=done.returncode)


def read(root, merge):
    """`Reading(paths, why)` for the commit MERGE of the repository at ROOT:
    the paths its resolution changed with `why` None, or no path and why it
    cannot be read, as the module docstring gives each answer."""
    listed = _run(root, *PARENTS, merge)
    if listed.returncode:
        return Reading((), _failed(listed, PARENTS))
    parents = listed.stdout.split("\n", 1)[0].split()[1:]
    if len(parents) != 2:
        count = len(parents)
        return Reading(
            (), PARENT_COUNT.format(count=count, s="" if count == 1 else "s")
        )
    done = _run(root, *COMMAND, SEPARATED, merge)
    if done.returncode:
        return Reading((), _failed(done, COMMAND))
    return Reading(tuple(path for path in done.stdout.split("\0") if path), None)
