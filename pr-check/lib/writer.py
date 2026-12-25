"""Which releases a refusal of a line the check does not know names: the
check's own, and those the work item's records name as their writer.

Two writers' records reach the check: those of Owlery's daemon and those of
a release of the AgenticSeal plugin. A line either gained after this copy of
the check was written is refused like a mistake, so the refusal says which
releases met (`sentence`), and the reader judges which of the two it is.

The check's own release is the `version` of `apps/desktop/package.json` in
the checkout this folder stands in (`own`), which is a clone of Owlery's
repository on GitHub and in `scripts/records-check.mjs`'s copy. A copy of
this folder alone has no such file: the check judges as it does otherwise,
and the sentence says that the release could not be read.

The writers are the last line `plugin: <X.Y.Z>` of `trail/gate.md`, a
release of AgenticSeal, and the last line `rules: owlery <version>` of
`inspection.md`, one of Owlery (`last`). Each is read as a whole line,
wherever in its record it stands and whatever `lib/fields.py` refuses around
it, since a record with an unknown line gives no block. Two versions of
Owlery are ordered as semantic versions (`newer`). A release of AgenticSeal
is ordered against none of Owlery's.

Standard library only; it imports `blocks` and `fields` beside it.
"""

import json
import os
import re
import sys

LIB = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, LIB)

import blocks
import fields

PACKAGE = os.path.join(LIB, "..", "..", "apps", "desktop", "package.json")

NUMBER = r"(?:0|[1-9][0-9]*)"
IDENTIFIER = rf"(?:{NUMBER}|[0-9]*[A-Za-z-][0-9A-Za-z-]*)"
# A semantic version. What follows a `+` orders nothing.
VERSION = re.compile(
    rf"({NUMBER})\.({NUMBER})\.({NUMBER})"
    rf"(?:-({IDENTIFIER}(?:\.{IDENTIFIER})*))?(?:\+[0-9A-Za-z.-]+)?"
)

OWN = "This check is Owlery {own}'s"
NO_OWN = "The release of Owlery this check is of could not be read"
NAMED = "{own}, and the work item's records name {writers} as what wrote them."
NONE_NAMED = "{own}, and no record of the work item names the release that wrote it."
PLUGIN_SAYS = (
    " Where {plugin} wrote the line as its form has it, the repository's "
    "inspection workflow moves to a release of Owlery that reads it."
)
NEWER_SAYS = (
    " {owlery} is newer than this check: where it wrote the line, the "
    "repository's inspection workflow moves to that version."
)


def own(path=PACKAGE):
    """The `version` of the `package.json` at PATH, or None where the file is
    not there, does not read or holds no such text."""
    try:
        with open(path, encoding="utf-8") as f:
            held = json.load(f)
    except (OSError, ValueError):
        return None
    version = held.get("version") if isinstance(held, dict) else None
    return version if isinstance(version, str) and version else None


def last(text, kind, key):
    """The value of the last line of TEXT that reads whole as KEY of the
    block KIND of `lib/fields.py`, or None. TEXT is None for a record that
    does not stand."""
    shape = kind.keys[key].shape
    found = None
    for line in blocks.gfm_lines(text or ""):
        if line.startswith(f"{key} ") and shape.fullmatch(line[len(key) + 1 :]):
            found = line[len(key) + 1 :]
    return found


def order(version):
    """What VERSION is ordered by, or None where it is no semantic version:
    its three numbers, then a pre-release before the release itself, a number
    of a pre-release before a word."""
    found = VERSION.fullmatch(version)
    if found is None:
        return None
    parts = found.group(4).split(".") if found.group(4) else []
    ids = tuple((0, int(p), "") if p.isdigit() else (1, 0, p) for p in parts)
    return tuple(int(n) for n in found.groups()[:3]), not parts, ids


def newer(version, than):
    """Whether VERSION stands after THAN. False where either is None or is no
    semantic version."""
    a, b = (order(v) if v else None for v in (version, than))
    return a is not None and b is not None and a > b


def sentence(mine, gate, inspection):
    """What a refusal says of the releases: MINE, `own`'s answer, and the
    writers that GATE and INSPECTION, the texts of the work item's
    `trail/gate.md` and `inspection.md`, name, each None where it does not
    stand."""
    said = OWN.format(own=mine) if mine else NO_OWN
    release = last(gate, fields.RUN_BLOCK, fields.PLUGIN)
    plugin = f"AgenticSeal {release}" if release else None
    rules = last(inspection, fields.VERDICT_BLOCK, fields.RULES)
    version = rules.split(" ", 1)[1] if rules else None
    owlery = f"Owlery {version}" if version else None
    writers = " and ".join(w for w in (plugin, owlery) if w)
    if not writers:
        return NONE_NAMED.format(own=said)
    return (
        NAMED.format(own=said, writers=writers)
        + (PLUGIN_SAYS.format(plugin=plugin) if plugin else "")
        + (NEWER_SAYS.format(owlery=owlery) if newer(version, mine) else "")
    )
