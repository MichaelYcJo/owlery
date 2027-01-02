"""Whether a change of a work item's `decisions.md` leaves an inspection
standing: a commit that does nothing to the file but mark steps taken, or add
the inspector's own steps with a verdict.

`decisions.md` is no closing record: a decision, a question's answer or a
reversal committed after an inspection is one no inspector read. Two changes
of it say nothing an inspector could have read. The commit of a verdict can
write the steps the inspector left for the person beside that verdict, and a
person marks a step taken once the act is done, which no branch shows.
`skills/code-review/scripts/chain_check.py` asks `alone` of one commit after
a run of the broad gate, and `since` of what followed the inspected commit or
that run, and leaves `decisions.md` out of the paths it reads where the
answer is yes, as it leaves out a closing record. Owlery's daemon reads the
same rule and has to give the same answer for the same history, so what
follows states the rule whole.

**A commit K changes left steps alone** where all of these hold:

  (a) K has one parent.
  (b) `decisions.md` of the work item's directory holds at K the text the
      parent holds, but for one or both of two changes, and it is a regular
      file with the mode the parent's has:
        - a mark: in a step block the parent holds, the line `state: left`
          reads `state: taken` and no other byte differs, the line's end
          among them, for one step or several, whoever left each;
        - an addition after the parent's last line: blank lines and one or
          more step blocks, each with the one line `by: inspector` and the
          one line `state: left`, and nothing else. A last line with no
          line end gains one.
      Where the parent holds no `decisions.md`, the file may open with the
      heading and the prose Owlery opens a new record with (`HEADING`,
      `OPENINGS`), then hold the addition, and nothing else. An empty
      new file is taken too, since it holds no text.
  (c) Where K makes an addition, `inspection.md` of the same directory, a
      regular file, holds at K every verdict block it holds at the parent,
      line for line and in the same order, and exactly one more after them.

A step block is what `lib/fields.py` returns of the whole text, and a verdict
block what `lib/inspection_runs.py` returns, so a block inside a longer fence or a comment, one in a list item
or refused for where it stands, and one with a second `state:` line
is none: an added line of it is a line that is no step's, and a mark in it is
another change. A step's id is not read. A text whose bytes are not UTF-8 is
not read, and K is then no such commit. A line ends at LF, CR or CRLF.

**`decisions.md` is left out over the range from a commit F to HEAD** where
both of these hold:

  - each commit of the branch's own after F, one that neither F nor the base
    holds, that has one parent or none and changed the file is such a K, and
    each merge among them holds the file as its first parent does;
  - the line of first parents from HEAD reaches F, and the same is true of
    each commit on it after F, one the base holds among them. So a merge
    whose first parent does not hold F, as one made on the base with the
    branch merged into it, does not carry another text of the file past the
    first item.

A file is held as another commit holds it where its bytes and its mode are
the same, or where neither holds it. A range at whose two ends the file is
the same is its caller's to leave alone, and `since` is not asked of it.

Where one of these does not hold, or git does not answer, the file is judged
as any other file is. The words of the verdict are not read, and neither are
the author, the subject and the trailers of K: each is as free to write as
the file.

Texts are read as the bytes git holds, since the check's own `git` gives a
CRLF as an LF. Each git command is built by `lib/gitcmd.py#argv`, and the
reading writes nothing.

Standard library only; it imports `fields`, `gitcmd` and `inspection_runs`
beside it, and `blocks` for the split of a text into lines.
"""

import functools
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blocks
import fields
import gitcmd
import inspection_runs

# The record of a work item's directory this module reads, and the file a
# verdict stands in.
RECORD = "decisions.md"
INSPECTION = "inspection.md"

# The words of a step's lines the rule names.
INSPECTOR = "inspector"
LEFT, TAKEN = "left", "taken"

# What Owlery opens a new record with: the heading that names the work item's
# directory, a blank line, and one line of prose, in each wording a build of
# Owlery that left steps has written
# (`apps/desktop/src/daemon/decision-record.ts#head`).
HEADING = "# Decisions and questions: {name}"
_LATEST = (
    "Each `aicd` block below is one decision made for this work item without "
    "asking the person, one question of its batch or one it was parked with, one "
    "question a stage of its chain asked, one step left for the person, or the "
    "one block that says its batch held no question. A line outside a block is "
    "prose."
)
_LATER = (
    "Each `{opener}` block below is one decision made for this work item without "
    "asking the person, one question of its batch or one it was parked with, one "
    "step left for the person, or the one block that says its batch held no "
    "question. A line outside a block is prose."
)
OPENINGS = (
    _LATEST,
    _LATER.format(opener="aicd"),
    _LATER.format(opener="iadd"),
    "Each `iadd` block below is one decision made for this work item without "
    "asking the person, one question it was parked with, or one step left for "
    "the person. A line outside a block is prose.",
)

REGULAR = ("100644", "100755")


class Unanswered(Exception):
    """git gave no answer to a question the rule asks."""


def _git(root, *args):
    """The bytes `git -C ROOT <args>` prints. Raises `Unanswered` where it
    exits non-zero, does not start or does not end in 60 s."""
    try:
        done = subprocess.run(
            gitcmd.argv("-C", root, *args), capture_output=True, timeout=60
        )
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise Unanswered from exc
    if done.returncode:
        raise Unanswered
    return done.stdout


@functools.lru_cache(maxsize=None)
def _entry(root, commit, path):
    """`(mode, object)` of PATH at COMMIT, given by its whole id, or None
    where that commit holds nothing there."""
    listed = _git(root, "ls-tree", "-z", "--full-tree", commit, "--", path)
    if not listed:
        return None
    mode, _kind, held = listed.split(b"\t", 1)[0].decode("ascii").split()
    return mode, held


def _text(root, entry):
    """The text of ENTRY (`_entry`), or None where it is no regular file or
    its bytes are not UTF-8."""
    mode, held = entry
    if mode not in REGULAR:
        return None
    try:
        return _git(root, "cat-file", "blob", held).decode("utf-8")
    except UnicodeDecodeError:
        return None


def _commits(root, *args):
    """`[(commit, parents)]` as `git rev-list --parents <args>` lists them."""
    listed = _git(root, "rev-list", "--parents", *args).decode("ascii")
    return [(line.split()[0], line.split()[1:]) for line in listed.splitlines()]


def _steps(text):
    """Each step block of TEXT that `lib/fields.py` returns."""
    return fields.read(text, fields.STEPS).blocks


def change(before, after, name):
    """What the text AFTER of a `decisions.md` does to the text BEFORE, None
    where the parent holds none, in the directory NAME: None where it is
    another change than the two of the rule's (b), True where it adds a step
    of the inspector's, and False where it adds none."""
    old = blocks.gfm_lines(before or "", keepends=True)
    new = blocks.gfm_lines(after, keepends=True)
    if len(new) < len(old):
        return None
    states = [block.fields[fields.STATE] for block in _steps(before or "")]
    left = {state.line - 1 for state in states if state.value == LEFT}
    ended = False
    for at, (was, now) in enumerate(zip(old, new)):
        if now == was:
            continue
        if was == was.rstrip("\r\n") == now.rstrip("\r\n"):
            # The last line, which had no end and gained one.
            ended = True
            continue
        end = was[len(was.rstrip("\r\n")) :]
        if at not in left or now != f"{fields.STATE} {TAKEN}{end}":
            return None
    start = len(old)
    if before is None:
        opening = [line.rstrip("\r\n") for line in new[:3]]
        if opening in ([HEADING.format(name=name), "", prose] for prose in OPENINGS):
            start = 3
    added = set()
    for block in _steps(after):
        by = block.fields.get(fields.BY)
        if block.line - 1 < start or by is None or by.value != INSPECTOR:
            continue
        if block.fields[fields.STATE].value == LEFT:
            added.update(range(block.line - 1, block.end))
    if any(at not in added and new[at].strip() for at in range(start, len(new))):
        return None
    if not added and (ended or len(new) > len(old)):
        return None
    return bool(added)


def _verdicts(text):
    """The lines of each verdict block of an `inspection.md`."""
    lines = blocks.gfm_lines(text)
    found = inspection_runs.read(text).blocks
    return [lines[block.line - 1 : block.end] for block in found]


def _adds_a_verdict(root, item, commit, parent):
    """The rule's (c), for COMMIT and its PARENT."""
    path = f"{item}/{INSPECTION}"
    held, was = _entry(root, commit, path), _entry(root, parent, path)
    if held is None:
        return False
    texts = [_text(root, held), "" if was is None else _text(root, was)]
    if None in texts:
        return False
    now, before = (_verdicts(text) for text in texts)
    return bool(now) and now[:-1] == before


def _alone(root, item, commit, parents):
    """`alone`, for COMMIT and its PARENTS, each by its whole id."""
    if len(parents) != 1:
        return False
    path = f"{item}/{RECORD}"
    held, was = _entry(root, commit, path), _entry(root, parents[0], path)
    if held is None or (was is not None and was[0] != held[0]):
        return False
    after = _text(root, held)
    before = None if was is None else _text(root, was)
    if after is None or (was is not None and before is None):
        return False
    adds = change(before, after, os.path.basename(item))
    if adds is None:
        return False
    return not adds or _adds_a_verdict(root, item, commit, parents[0])


def alone(root, item, commit):
    """True where COMMIT, which changed `decisions.md` of the work item's
    directory ITEM in the repository at ROOT, changes left steps alone, and
    False where it does not or git does not answer."""
    try:
        ((full, parents),) = _commits(root, "--no-walk", commit)
        return _alone(root, item, full, parents)
    except Unanswered:
        return False


def since(root, item, sha, base):
    """True where `decisions.md` of ITEM is left out over the range from SHA,
    a commit HEAD holds and at which the file differs from HEAD's, to HEAD,
    BASE being the ref the pull request merges into; False where it is not or
    git does not answer."""
    path = f"{item}/{RECORD}"
    try:
        full = _git(root, "rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}")
        full = full.decode("ascii").strip()
        own = _commits(root, "HEAD", f"^{full}", f"^{base}")
        line = _commits(root, "--first-parent", "HEAD", f"^{full}")
        if not line or line[-1][1][:1] != [full]:
            return False
        for commit, parents in dict([*own, *line]).items():
            was = _entry(root, parents[0], path) if parents else None
            if _entry(root, commit, path) == was:
                continue
            if not _alone(root, item, commit, parents):
                return False
        return True
    except Unanswered:
        return False
