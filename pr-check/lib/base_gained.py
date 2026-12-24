"""Where a cleared inspection lapsed at work its base gained after it.

The cleared commit can already hold a commit of another work item, as on a
branch that stands on that work item's branch, and take work of it back.
While the base does not hold that commit, the pull request changes nothing
at such a path, and the inspection reads no change there. Once the base
gains the commit, the pull request removes the base's work there. No content
of the branch moves, so the comparison of the branch's own content since the
cleared commit shows nothing. `skills/code-review/scripts/chain_check.py#since_cleared`
reads this module's answer beside that comparison, and Owlery's daemon gives
the same answer for the same commits
(`apps/desktop/src/daemon/base-gained.ts`).

`recorded` gives the commit of the base an inspection's `target:` line names
after `against`, where the base still is or holds it: what follows the
word's last `@`, or the whole word where it holds none. A line that names
the base alone, as Owlery wrote before issue #1948, gives none, and no path
is read for it.

`read` takes, path by path, what changed from the state the cleared commit
shared with that commit to the state HEAD shares with the base now
(`shared_state.py`), and gives each path outside the work item's directory
where HEAD does not hold that change, in git's order. It gives none where
the cleared commit shares the same commits with the base now as with the
recorded commit. A path is read where HEAD differs from the state it shares
with the base now, and it is given:

- where the shared commits of either state conflict there;
- where the two states hold different things there, and HEAD's content or
  its mode is what the first state holds and the second holds another;
- where the two states hold different things there, each side that stands is
  a regular file and none is binary, and `git merge-file --ours`, which keeps
  HEAD's lines where both changed the same ones or ones side by side, gives
  another content than HEAD's, or fails. So a place HEAD did not put back
  as the first state holds it is not told: one with lines of its own over
  the change or right beside it, one that took back only a part of the
  change there, and lines the change edited that HEAD deleted. A side that
  does not stand is read as an empty file.

A binary file, a link and a submodule that both sides changed are read as
HEAD's own change. Where git makes no merge of the shared commits of either
state, the paths are those that differ between HEAD and a commit HEAD
shares, and between one of those and a commit the first state shares.

The merge of a file runs in a temporary folder, with no global and no system
configuration of git. The reading writes nothing to the tree or to a ref.
Each git command is built by `lib/gitcmd.py#argv`.

Standard library only, and Python 3.9 syntax; it imports `gitcmd` and
`shared_state` beside it.
"""

import collections
import os
import re
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gitcmd
import shared_state

# What a commit holds at a path: its mode and its object's id, as `git diff
# --raw` prints them. A path the commit does not hold has the mode `ABSENT`
# and an id of zeros.
Side = collections.namedtuple("Side", "mode id")
ABSENT = "000000"

# The modes of a regular file, and the one of no file.
MERGEABLE = frozenset(("100644", "100755", ABSENT))

# How many of a file's first bytes git looks for a NUL in, to tell a binary
# file from a text.
BINARY_BYTES = 8000

# A commit's id as the word after `against` may hold it.
BASE_COMMIT = re.compile(r"[0-9a-f]{7,40}\Z")

# git's listing of the paths at which two commits differ, a moved submodule
# pointer among them, and a moved file as both of its paths.
DIFFER = (
    "diff-tree",
    "-r",
    "-z",
    "--no-renames",
    "--ignore-submodules=none",
    "--raw",
    "--no-abbrev",
)

# What the merge of a file is run under, beside the check's own environment.
NO_CONFIGURATION = {
    "GIT_CONFIG_GLOBAL": os.devnull,
    "GIT_CONFIG_NOSYSTEM": "1",
}


def _run(root, *args, **options):
    """The completed `git -C ROOT <args>`, its output as bytes."""
    return subprocess.run(
        gitcmd.argv("-C", root, *args), capture_output=True, timeout=60, **options
    )


def recorded(root, word, base):
    """The commit of BASE the word after `against` names, whole, or None
    where it names none, where the repository holds no commit whose id opens
    with it, and where BASE neither is nor holds that commit."""
    said = word.rsplit("@", 1)[-1]
    if not BASE_COMMIT.match(said):
        return None
    named = _run(root, "rev-parse", "--verify", "--quiet", f"{said}^{{commit}}")
    commit = named.stdout.decode("ascii", "replace").strip()
    if named.returncode or not commit.startswith(said):
        return None
    if _run(root, "merge-base", "--is-ancestor", commit, base).returncode:
        return None
    return commit


def _differing(root, before, after, item):
    """`{path: (Side, Side)}` of each path outside ITEM at which the commits
    BEFORE and AFTER differ, in git's order, with what each holds there."""
    outside = f":(top,exclude,literal){item}"
    done = _run(root, *DIFFER, before, after, "--", outside, check=True)
    fields = done.stdout.decode("utf-8", "replace").split("\0")
    paths = {}
    for at in range(0, len(fields) - 1, 2):
        mode, after_mode, oid, after_oid = fields[at].lstrip(":").split(" ")[:4]
        paths[fields[at + 1]] = (Side(mode, oid), Side(after_mode, after_oid))
    return paths


def _bytes(root, side):
    """The bytes of the file a commit holds at a path, none for a path it
    does not hold."""
    if side.mode == ABSENT:
        return b""
    return _run(root, "cat-file", "blob", side.id, check=True).stdout


def _lacks_change(head, seen, fork):
    """Whether the text HEAD lacks a change FORK made to SEEN. A merge git
    does not make counts as another content than HEAD's."""
    with tempfile.TemporaryDirectory(prefix="owlery-base-gained-") as folder:
        for name, text in (("head", head), ("seen", seen), ("fork", fork)):
            with open(os.path.join(folder, name), "wb") as out:
                out.write(text)
        merged = _run(
            folder,
            "merge-file",
            "-p",
            "--ours",
            "head",
            "seen",
            "fork",
            env={**os.environ, **NO_CONFIGURATION},
        )
    return merged.returncode != 0 or merged.stdout != head


def _took_back(root, head, seen, fork):
    """Whether HEAD took back, at one path, the change FORK made to SEEN."""
    if head.id == seen.id and fork.id != seen.id:
        return True
    if head.mode == seen.mode and fork.mode != seen.mode:
        return True
    if any(side.mode not in MERGEABLE for side in (head, seen, fork)):
        return False
    texts = [_bytes(root, side) for side in (head, seen, fork)]
    if any(b"\0" in text[:BINARY_BYTES] for text in texts):
        return False
    return _lacks_change(*texts)


def _unmerged(root, seen, fork, item):
    """The paths where work the base gained may be missing, as far as it can
    be told where git makes no merge of the shared commits of either."""
    still, gained = {}, set()
    for shares in fork:
        still.update(dict.fromkeys(_differing(root, shares, "HEAD", item)))
        for shared in seen:
            gained.update(_differing(root, shared, shares, item))
    return [path for path in still if path in gained]


def read(root, cleared, commit, base, item):
    """The paths outside ITEM at which the inspection of the commit CLEARED,
    read against the base's commit COMMIT, lapsed by HEAD over work BASE
    gained since, as the module docstring gives them."""
    seen = shared_state.read(root, cleared, commit)
    if seen.commits == shared_state.read(root, cleared, base).commits:
        return []
    fork = shared_state.read(root, "HEAD", base)
    if seen.state is None or fork.state is None:
        return _unmerged(root, seen.commits, fork.commits, item)
    gained = _differing(root, seen.state, fork.state, item)
    conflicts = {*seen.conflicts, *fork.conflicts}
    return [
        path
        for path, (shared, held) in _differing(root, fork.state, "HEAD", item).items()
        if path in conflicts
        or (path in gained and _took_back(root, held, gained[path][0], shared))
    ]
