"""Where one run's section of a work item's `inspection.md` ends and the next
begins, and what the whole file then holds.

Each run of an inspector appends a section, and a later one is written below
whatever the earlier ones left: a comment, HTML or a list's fence that one
leaves open would pair with a line of the next. So the text is cut at each line
that is `## Run <N>` alone (`RUN_HEADING`), and each part is read by itself by
the records' one rule (`lib/record_lines.py`), the part above the first such
line among them. An inspection the AgenticSeal plugin wrote holds no such line,
and is read as one part.

A comment that a part leaves open may hold what stands below it, as a person
takes a run back, or its writer may have forgotten to end it, and the text does
not say which. So the first run's heading or block it holds, up to the line that
ends it or the file's end, is refused, and no block it holds is given
(`_commented_out`). One that holds a comment of its own may go on past the end
of that one, where Markdown ends both, up to the end that pairs with it. A lone
one, whose HTML Markdown closes above any end below it, holds all that follows
(`lib/record_lines.py#RecordLines`). Owlery's daemon ends each comment a section
leaves open, and each lone one, as it writes the section, so none it wrote
stands so.

A heading of a run in a fence that closes is a quotation the cut parts, or
stands below a fence that a section left open. What the parts are refused for in
that fence gives way to one refusal at the heading (`_quoted_runs`).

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
# What opens a comment, what ends one, and the two shortest comments, `<!-->` and
# `<!--->`, whose opener ends them.
COMMENT_MARKS = re.compile(f"{blocks.OPENER}(?:-?>)?|{blocks.CLOSER}")
NO_VERDICT = (
    "`{line}` stands below the newest verdict that reads, so a newer section "
    "holds no verdict that reads: open its verdict's block with a line of three "
    "backticks and `aicd` alone, or, where it gives no verdict, move this line "
    "above that verdict or delete it"
)
COMMENTED_OUT = (
    "{what} may be commented out, since the HTML comment that opens at line "
    "{comment} may not have ended here: where it was taken back, delete it with the "
    "comment, and where it counts, end the comment above it"
)
HIDDEN_BELOW = (
    "{what} may be commented out, since no line below line {comment} ends the HTML "
    "comment that opens there: where it was taken back, delete it with the comment, "
    "and where it counts, end the comment on line {comment}"
)
QUOTED_RUN = (
    "`{heading}` stands between the fence that opens at line {first} and the one "
    "that closes at line {last}, and Owlery begins another run's section at each "
    "such line, in a quotation too: where the fence quotes it, write `>` before "
    "it on its line, and where the section counts, close the fence above it"
)


def _run_headings(lines):
    """The 0-based line of each heading of a run's section among LINES."""
    return [n for n, line in enumerate(lines) if RUN_HEADING.fullmatch(line)]


def _parts(lines):
    """`[(above, lines)]` for each part of LINES, an inspection's: how many of
    the file's lines stand above it, and its own."""
    starts = [0] + [n for n in _run_headings(lines) if n]
    return [
        (above, lines[above:below])
        for above, below in zip(starts, starts[1:] + [len(lines)], strict=True)
    ]


def _end_of(lines, first):
    """The line at which a comment ends that opens at the line FIRST: the end
    that pairs with its opener, each comment opened within it ended first; where
    none does, the first end from there on, as Markdown has it; and the count of
    LINES where they hold no end."""
    depth, last = 0, len(lines)
    for index in range(first, len(lines)):
        for mark in COMMENT_MARKS.findall(lines[index]):
            depth += {blocks.OPENER: 1, blocks.CLOSER: -1}.get(mark, 0)
            if mark != blocks.OPENER:
                last = min(last, index)
            if depth == 0:
                return index
    return last


def _comments(lines, parts):
    """`[(first, last, lone)]`, the comments that open in PARTS, each by its
    0-based line in the file with the line that ends it (`_end_of`), the count of
    LINES for a lone one. One that opens within another is left out, but for a
    lone one within one that ends."""
    found, past = [], -1
    for above, own in parts:
        for first, last, lone in record_lines.record_lines(own).comments:
            if above + first >= past or (lone and past < len(lines)):
                ends = max(above + last, _end_of(lines, above + first))
                past = len(lines) if lone else ends
                found.append((above + first, past, lone))
    return found


def _commented_out(lines, parts, got):
    """GOT, what PARTS gave, without what a comment holds: the first run's
    heading in it, or block that its part gave, is refused."""
    found, refusals, unplaced = got
    for first, last, lone in _comments(lines, parts):
        held = [n + 1 for n in _run_headings(lines) if first < n <= last]
        opened = [block.line for block in found if first + 1 < block.line <= last + 1]
        if not held and not opened:
            continue
        line = min(held + opened)
        what = f"`{lines[line - 1]}`" if line in held else "the block"
        found = [block for block in found if not first + 1 < block.line <= last + 1]
        says = HIDDEN_BELOW if lone else COMMENTED_OUT
        refusals = refusals + [(line, says.format(what=what, comment=first + 1))]
        unplaced = unplaced | {line}
    return found, refusals, unplaced


def _beside_quotes(above, own, closed):
    """OWN, a part's lines, those of each fence blank that opens above the part
    or closes below it, since the part read alone would hold that fence, or the
    line that closes it, left open."""
    below = above + len(own)
    cut = [each for each in closed if each[0] < above <= each[1] or each[0] < below <= each[1]]
    return [
        "" if any(first <= above + n <= last for first, last in cut) else line
        for n, line in enumerate(own)
    ]


def _quoted_runs(lines, closed, got):
    """GOT, what the parts gave, with one refusal at the first run's heading in
    each of CLOSED, the fences of LINES that close, in place of the refusals and
    the blocks that stand in the fence. The cut leaves that fence open in one
    part, which is refused by itself too, so no text is refused for this alone."""
    found, refusals, unplaced = got
    for first, last in closed:
        heading = next((n for n in _run_headings(lines) if first < n < last), None)
        held = {line for line, _why in refusals if first < line <= last + 1}
        if heading is None:
            continue
        found = [block for block in found if not first < block.line <= last + 1]
        said = QUOTED_RUN.format(heading=lines[heading], first=first + 1, last=last + 1)
        refusals = [each for each in refusals if each[0] not in held] + [(heading + 1, said)]
        unplaced = (unplaced - held) | {heading + 1}
    return found, refusals, unplaced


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
    notices and unplaced lines, in the file's order, what a comment left open or
    a fence around a run's heading makes of them, and the refusal of a newer
    section that holds no verdict that reads. That one is given only where
    nothing else below the newest verdict is refused, since the other names what
    to change more closely, and it is `unplaced`, as it refuses no line of a
    block."""
    whole = blocks.gfm_lines(text or "")
    parts = _parts(whole)
    closed = record_lines.record_lines(whole).closed
    reads = [
        fields.read_lines(_beside_quotes(above, own, closed), kinds, above) for above, own in parts
    ]
    found = [block for part in reads for block in part.blocks]
    refusals = [refusal for part in reads for refusal in part.refusals]
    unplaced = {line for part in reads for line in part.unplaced}
    quoted = _quoted_runs(whole, closed, (found, refusals, unplaced))
    found, refusals, unplaced = _commented_out(whole, parts, quoted)
    if found and not any(line > found[-1].end for line, _why in refusals):
        below = _below_newest(parts, found[-1].end)
        if below is not None:
            line, said = below
            refusals.append((line, NO_VERDICT.format(line=said.strip())))
            unplaced.add(line)
    notices = [notice for part in reads for notice in part.notices]
    return fields.Read(found, refusals, notices, unplaced)
