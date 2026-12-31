"""Where one run's section of a work item's `inspection.md` ends and the next
begins, and what the whole file then holds.

Each run of an inspector appends a section, and a later one is written below
whatever the earlier ones left: a comment, HTML or a list's fence that one
leaves open would pair with a line of the next. So the text is cut at each line
that is `## Run <N>` alone (`RUN_HEADING`), wherever that line stands, in a
quotation too, and each part is read by itself by the records' one rule
(`lib/record_lines.py`), the part above the first such line among them. A
section then reads for good as it read when it was handed over, and a comment
that opens in one section holds nothing of the next. An inspection the
AgenticSeal plugin wrote holds no such line, and is read as one part.

The newest verdict that reads is not taken for the work item's where a newer
section holds none that reads, as one whose block's opener is misspelt: the
first heading of the second level below that verdict, or line that opens with
`Verdict:`, is refused there (`_below_newest`). A line in a quotation that holds
a block says nothing of a section.

The daemon reads an inspection by the same rule
(`apps/desktop/src/daemon/inspection-runs.ts`), and
`apps/desktop/test/inspection-runs.test.ts` hands one table of texts to both.
Every arm of `chain_check.py` that reads an `inspection.md`, and
`lib/left_steps.py`, goes through `read`.

Standard library only; it imports `blocks`, `fields`, `lines` and
`record_lines` beside it.
"""

import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import blocks
import fields
import lines as markdown_lines
import record_lines

# The line a run's section opens with, whole.
RUN_HEADING = re.compile(r"## Run [1-9][0-9]*")
# A line that opens as a verdict's does, past white space, a list's marks and
# emphasis.
VERDICT_LOOKING = re.compile(
    r"(?:[\s*_+-]|[0-9]{1,9}[.)](?=[ \t]))*[vV][eE][rR][dD][iI][cC][tT][*_]*[ \t]*:"
)
NO_VERDICT = (
    "`{line}` stands below the newest verdict that reads, so a newer section "
    "holds no verdict that reads: open its verdict's block with a line of three "
    "backticks and `aicd` alone, or, where it gives no verdict, move this line "
    "above that verdict or delete it"
)


def _parts(lines):
    """`[(above, lines)]` for each part of LINES, an inspection's: how many of
    the file's lines stand above it, and its own."""
    starts = [0] + [n for n, line in enumerate(lines) if n and RUN_HEADING.fullmatch(line)]
    return [
        (above, lines[above:below])
        for above, below in zip(starts, starts[1:] + [len(lines)], strict=True)
    ]


def _below_newest(parts, end):
    """`(line, said)` of the first heading of the second level, or line that
    opens with `Verdict:`, below the 1-based line END, or None."""
    for above, lines in parts:
        if above + len(lines) <= end:
            continue
        placed = record_lines.record_lines(lines)
        for index in range(max(end - above, 0), len(lines)):
            opens = VERDICT_LOOKING.match(lines[index]) and not any(
                first <= index <= last for first, last in placed.quotations
            )
            if opens or markdown_lines.heading_level(placed.shown[index]) == 2:
                return above + index + 1, lines[index]
    return None


def read(text, kinds=fields.INSPECTION):
    """`fields.Read` of TEXT, an inspection's: each part's blocks, refusals,
    notices and unplaced lines, in the file's order, and the refusal of a newer
    section that holds no verdict that reads. That one is given only where
    nothing else below the newest verdict is refused, since the other names what
    to change more closely, and it is `unplaced`, as it refuses no line of a
    block."""
    parts = _parts(blocks.gfm_lines(text or ""))
    reads = [fields.read_lines(lines, kinds, above) for above, lines in parts]
    found = [block for part in reads for block in part.blocks]
    refusals = [refusal for part in reads for refusal in part.refusals]
    unplaced = {line for part in reads for line in part.unplaced}
    if found and not any(line > found[-1].end for line, _why in refusals):
        below = _below_newest(parts, found[-1].end)
        if below is not None:
            line, said = below
            refusals.append((line, NO_VERDICT.format(line=said.strip())))
            unplaced.add(line)
    notices = [notice for part in reads for notice in part.notices]
    return fields.Read(found, refusals, notices, unplaced)
