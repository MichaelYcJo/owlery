"""What the check reads of a work item's `pr.md`, the first part of the pull
request body a run under the AgenticSeal plugin composes, and of the two
records that stand beside it.

The plugin writes the file after the verdict and no party clears it, so this
reads its form: each line that is none of the kinds below is a line of
somebody's own (`outside`). The kinds, each a whole line:

  blank          nothing but white space
  issues         one or more references, each `Closes #<n>` or `Part of
                 #<n>`, its first letter in either case, with `.`, `,`, `and`
                 or spaces between two of them and nothing after the last but
                 a `.`
  quote          `- "<text>" (` then a path in backticks, any text, and `)`
  default        a line whose text, each run of white space made one space,
                 stands in the work item's `routing.md` read the same way:
                 the plugin has the file carry the sentence there on the
                 languages of the records
  attribution    a line that opens with one of `ATTRIBUTIONS`

It reads a line's form and no more. Whether the words of a quote stand in the
record its path names is not read here.

`prefix_row` finds the row of `frame/plan.md` *Judgments of the run* whose
`Judgment` cell opens with `PREFIX_OPEN`, which AgenticSeal quotes in the
body. `open_rows` reads the rows of `gaps.md` that are open, each an `aicd`
block, in the keys of the closing memo's form
(`apps/desktop/src/daemon/closing-memo.ts` is the daemon's reader).

When the three are read is `chain_check.py#first_part`'s.

Standard library only; it imports `blocks`, `fields` and `lines` beside it.
"""

import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import blocks
import fields
import lines

_REFERENCE = r"(?:[Cc]loses|[Pp]art of) #[1-9][0-9]*"
_BETWEEN = r"[ \t.,]+(?:and[ \t.,]+)?"
ISSUES = re.compile(rf"{_REFERENCE}(?:{_BETWEEN}{_REFERENCE})*\.?")
CLOSES = re.compile(r"[Cc]loses #")
QUOTE = re.compile(r'- ".+" \(`[^`]+`.*\)')
ATTRIBUTIONS = ("\U0001f916 Generated with ", "Co-Authored-By: ")

FORM = (
    "a line of `pr.md` is blank, `Closes #<n>` or `Part of #<n>` with "
    'nothing else beside such references, a quote `- "<text>" (`<path>` '
    "<where>)`, a sentence of the work item's `routing.md`, or the "
    "attribution line"
)

JUDGMENTS = "## Judgments of the run"
JUDGMENT_CELL = "Judgment"
# No colon: releases of AgenticSeal before 0.53.0 wrote the row as `…title
# takes, and which issues it closes:`, and no command of theirs held it to one
# spelling.
PREFIX_OPEN = "Which prefix the pull request's title takes"

UNVERIFIED = "unverified:"
ITEM = "item:"
ANSWERER = "answerer:"
STATE = "state:"
CLOSURE = "closure:"
GROUNDS = "grounds:"
OPEN = "open"
NOTHING = "none"
_TEXT = fields.Spec(r"\S.*", fields.AT_MOST_ONE, "it takes text")
MEMO_BLOCK = fields.Kind(
    "closing memo",
    {
        UNVERIFIED: fields.Spec(
            r"[1-9][0-9]*|none", fields.ONE, "it is the row's number, or `none`"
        ),
        ITEM: _TEXT,
        ANSWERER: _TEXT,
        STATE: fields.Spec(
            "open|closed", fields.AT_MOST_ONE, "a row's state is `open` or `closed`"
        ),
        CLOSURE: _TEXT,
        GROUNDS: _TEXT,
    },
)
NO_BLOCK = "it holds no block that opens with `unverified:`"
LACKS = "row {number} holds no `{key}` line, and a row holds one"


def _spaced(text):
    """TEXT with each run of white space made one space, and none at its
    ends."""
    return " ".join(text.split())


def outside(text, routing):
    """The 1-based number of each line of TEXT, a `pr.md`, that is none of the
    form's kinds; ROUTING is the text of the work item's `routing.md`."""
    declared = _spaced(routing)
    return [
        number
        for number, line in enumerate(blocks.gfm_lines(text), 1)
        if not (
            ISSUES.fullmatch(line.rstrip())
            or QUOTE.fullmatch(line.rstrip())
            or line.startswith(ATTRIBUTIONS)
            or _spaced(line) in declared
        )
    ]


def closes(text):
    """The 1-based number of the first line of TEXT, a `pr.md`, that is a line
    of issues and holds a `Closes`, or None."""
    for number, line in enumerate(blocks.gfm_lines(text), 1):
        if ISSUES.fullmatch(line.rstrip()) and CLOSES.search(line):
            return number
    return None


def prefix_row(plan):
    """Whether PLAN, the text of a `frame/plan.md`, holds a row under
    `JUDGMENTS` whose `JUDGMENT_CELL` cell opens with `PREFIX_OPEN`."""
    at = None
    inside = False
    for line in lines.readable(plan):
        level = lines.heading_level(line)
        if level is not None and level <= 2:
            inside, at = line.strip() == JUDGMENTS, None
            continue
        cells = lines.split_row(line) if inside else None
        if cells is None:
            continue
        if at is None:
            at = cells.index(JUDGMENT_CELL) if JUDGMENT_CELL in cells else None
        elif len(cells) > at and cells[at].startswith(PREFIX_OPEN):
            return True
    return False


def open_rows(memo):
    """`(rows, unread)` of MEMO, the text of a `gaps.md`: `(number, item,
    answerer)` of each open row that reads, in order, and `(line, why)` for
    each thing of the memo that does not read, a memo with no block among
    them at line 0."""
    found = fields.read(memo, (MEMO_BLOCK,))
    unread = list(found.refusals) + list(found.notices)
    if not found.blocks and not unread:
        unread.append((0, NO_BLOCK))
    rows = []
    for block in found.blocks:
        said = {key: field.value for key, field in block.fields.items()}
        number = said[UNVERIFIED]
        if number == NOTHING:
            continue
        lacks = next((k for k in (ITEM, ANSWERER, STATE) if k not in said), None)
        if lacks is not None:
            unread.append((block.line, LACKS.format(number=number, key=lacks)))
        elif said[STATE] == OPEN:
            rows.append((number, said[ITEM], said[ANSWERER]))
    return rows, sorted(unread)
