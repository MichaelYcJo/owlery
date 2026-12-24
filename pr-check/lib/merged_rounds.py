"""The round records of an earlier part of a work item, as the base already
holds them: which `fixed` closes stand on a later part's branch with no
commit of the fix there, and from where the commits after the last round are
read.

A work item can merge in more than one pull request. A squash or a rebase
leaves the commits its round records name on the earlier part's branch
alone, so a later part, cut from the base after that merge, holds the
records and none of those commits. The pull request that brought a record to
the base was judged on it, so this module reads the record there, by two
rules. `skills/code-review/scripts/chain_check.py#records` asks for both.

**The shared commit** is the state the branch's head last shared with the
base, as `lib/shared_state.py` reads it: the one newest commit both hold, or
git's own merge of them where there is more than one. It is never the base's
tip, so a record the base gained and the branch has not taken holds nothing.
The shared commit holds no record at a path where its own shared commits
conflict, and none at all where git makes no such merge or the two share no
commit. A record there counts only where it reads whole, which is that the
check's reader refuses nothing in it.

**A held close** is a `fixed` close whose commit the head does not hold,
where the shared commit holds a record at the same path that reads whole and
closes the finding of that number `fixed` by the same commit, the commit
written the same, with the same `location:` paths of the finding and the
same ones of its close, in the same order (`Earlier.closes`). A held close
needs no commit on the branch, and nothing reads what its commit changed, so
the answer is the same in a clone that lacks that commit. It is a fix of the
records alone where every one of those paths lies in the work item's
directory. Every other `fixed` close whose commit the head does not hold is
refused.

**A held last round** is the newest round record of the head, where the head
does not hold the commit its `target:` names, and the record at the same path
of the shared commit reads whole and names the same commit, written the same
(`Earlier.since`). The commits after it are then the branch's own commits
that the base does not hold, and every rule on the commits after the last
round reads those. `Earlier.since` gives a commit both the head and the base
hold, so the commits the head holds and neither it nor the base does are
those.

Where the head holds the commit of a close or of a last round, neither rule
is asked, and the commit is read as on one branch: as where the earlier part
reached the base by a merge commit, or a session joined its commits. That
test is the caller's.

Standard library only, and Python 3.9 syntax; it imports `shared_state`
beside it.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shared_state


class Earlier:
    """The round records the head of the repository at ROOT shares with BASE.

    GIT answers each git command (`chain_check.py#git`: its stdout, or None
    where git exited non-zero). PARSE is the check's one reader of a round
    record, handed a record's text and its path from the top of the
    repository: it gives `(record, errors)`, the record with its `target` and
    its `findings`, each with its `number`, its `verdict`, the paths of its
    own `location:` as `located`, and those followed by its close's as
    `paths`."""

    def __init__(self, git, root, base, parse):
        self.git, self.root, self.base, self.parse = git, root, base, parse

    def record(self, path):
        """The record the shared commit holds at PATH, or None where it holds
        none that counts, as the module docstring gives it."""
        shared = shared_state.read(self.root, "HEAD", self.base)
        if shared.state is None or path in shared.conflicts:
            return None
        text = self.git(self.root, "show", f"{shared.state}:{path}")
        if text is None:
            return None
        record, errors = self.parse(text, path)
        return None if errors else record

    def closes(self, path, finding):
        """Whether the record of the shared commit at PATH closes FINDING, a
        `fixed` one of the head's record there, as the head's does."""
        record = self.record(path)
        return record is not None and any(
            (held.number, held.verdict, held.located, held.paths)
            == (finding.number, finding.verdict, finding.located, finding.paths)
            for held in record.findings
        )

    def since(self, path, target):
        """The commit after which the branch's own commits stand, where the
        record of the shared commit at PATH, the head's newest, names TARGET,
        else None."""
        record = self.record(path)
        if record is None or record.target != target:
            return None
        return shared_state.read(self.root, "HEAD", self.base).commits[0]
