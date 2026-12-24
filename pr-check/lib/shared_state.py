"""The shared state of two names: what a branch and its base both held
before they went apart.

The shared commits of two names are what `git merge-base --all` prints for
them. There is more than one where neither holds the other, as where another
work item's branch that holds a commit of this one reached the base by a
merge commit after this branch had merged the base.
`skills/code-review/scripts/chain_check.py#moved_since` compares a cleared
inspection's commit and HEAD with this module's answer, as `base_gained.py`
does with the answers for two commits of the base, and Owlery's daemon
reads the same answer for the same two names
(`apps/desktop/src/daemon/shared-state.ts`).

`read` gives:

- no shared commit where the two share none, and where git names no commit
  for one of them, and then no state;
- the shared commit as the state where there is one;
- git's own merge of the shared commits as the state where there are more,
  taken in the order of their ids, each merge with the next commit. `git
  merge-tree --write-tree` makes each merge, and `git commit-tree` writes its
  result as a commit whose parents are the two it merged, so git finds their
  own shared commits. A merge that conflicts gives the tree git wrote. At the
  paths of `conflicts` that tree holds what git wrote there: a file with its
  marks, or one side whole, as for a binary file or a file one side deleted.
  So its content at such a path says nothing of what the two shared;
- no state where git made no merge of them, as a git older than 2.38, which
  does not know `--write-tree`, makes none.

The merge runs under the configuration the check's git reads, as
`lib/merge_resolution.py` does; the pull request's runner holds no person's
configuration, and the daemon runs it with no global and no system one,
and with no attributes file but the repository's own and one its
configuration names. It writes objects into the repository, and no ref, no
index and no file of a worktree. Its commits hold one author and one date,
so the same shared commits give the same id at every reading. Each git
command is built by `lib/gitcmd.py#argv`.

Standard library only, and Python 3.9 syntax; it imports `gitcmd` beside
it.
"""

import collections
import functools
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitcmd

# One reading, as `read` gives it: the shared `commits` in the order of their
# ids, the commit that is the `state`, else None, and the paths at which
# git's merge of the shared commits has `conflicts`.
Reading = collections.namedtuple("Reading", "commits state conflicts")

# A tree's id as git prints it.
TREE_ID = re.compile(r"(?:[0-9a-f]{40}|[0-9a-f]{64})\Z")

# The one author and the one date the commits of a merge hold.
IDENTITY = {
    f"GIT_{party}_{field}": value
    for party in ("AUTHOR", "COMMITTER")
    for field, value in (
        ("NAME", "shared state"),
        ("EMAIL", "shared-state@localhost"),
        ("DATE", "1000000000 +0000"),
    )
}


def _run(root, *args):
    """The completed `git -C ROOT <args>`, built by `gitcmd.argv`."""
    return subprocess.run(
        gitcmd.argv("-C", root, *args),
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
        env={**os.environ, **IDENTITY},
    )


def _merge(root, one, other):
    """`(commit, conflicts)` of git's merge of the commits ONE and OTHER, or
    None where git made none. Git exits with 1 where the merge conflicts, and
    prints the tree it wrote and then each path in conflict."""
    done = _run(
        root,
        "merge-tree",
        "--write-tree",
        "--name-only",
        "-z",
        "--no-messages",
        one,
        other,
    )
    if done.returncode not in (0, 1):
        return None
    fields = [field for field in done.stdout.split("\0") if field]
    if not fields or not TREE_ID.match(fields[0]):
        return None
    made = _run(
        root, "commit-tree", fields[0], "-p", one, "-p", other, "-m", "the shared state"
    )
    if made.returncode:
        return None
    return made.stdout.strip(), fields[1:]


@functools.lru_cache(maxsize=None)
def read(root, one, other):
    """`Reading(commits, state, conflicts)` for the names ONE and OTHER of
    the repository at ROOT, as the module docstring gives each answer. The
    same question asked again in one run starts no process."""
    asked = _run(root, "merge-base", "--all", one, other)
    commits = () if asked.returncode else tuple(sorted(asked.stdout.split()))
    if not commits:
        return Reading(commits, None, ())
    state = commits[0]
    conflicts = {}
    for commit in commits[1:]:
        merged = _merge(root, state, commit)
        if merged is None:
            return Reading(commits, None, ())
        state = merged[0]
        conflicts.update(dict.fromkeys(merged[1]))
    return Reading(commits, state, tuple(conflicts))
