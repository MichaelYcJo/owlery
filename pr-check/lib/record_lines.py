"""Where the blocks of a work item's record stand among the lines of its
prose.

A record is prose an agent or a person wrote with blocks in it, so the rule
asks of each line that opens a block whether it can be a quotation, and of no
other line what Markdown makes of it:

  a block       opens at a line that is an opener whole (`OPENERS`), and ends
                at the first line below that closes a fence of three backticks
  a quotation   gives nothing and refuses nothing: a fence of four or more
                backticks, or of tildes, that stands behind at most three
                spaces and closes below, and a line behind `>`
  prose         changes nothing of the blocks below it: HTML, a fence of
                three backticks, a fence in a list or behind an indent, a
                comment that holds no block. One that never closes holds its
                own line alone
  refused       a block that may be a quotation or the record's own, at its
                opener, with every other block read as before: a block inside
                a comment; one between a fence of three backticks left open
                above it and a bare fence below that can close it; one in a
                longer fence behind a list mark or more than three spaces;
                one in a longer fence while a longer fence of the same
                character is one too many; and one that never closes. So is
                an opener with something before it on its line. A finding
                lost with no word costs more than a record that is refused

The daemon holds the same rule (`apps/desktop/src/daemon/record-lines.ts`),
and `apps/desktop/test/record-lines.test.ts` hands one table of texts to
both. A change to the rule is a change to both, with a text for it there. The
walk that readers of tables use (`lib/blocks.py#walk`) is another rule: it
says where a line is not sure, and its readers fall back there, where a
record's reader has nothing to fall back to.

Standard library only; it imports `blocks` beside it. `lib/fields.py` reads a
record's blocks through it, and `chain_check.py` a round record's headings.
"""

import collections
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    import blocks
except ImportError as missing:
    raise ImportError(
        "cannot read "
        + os.path.join(os.path.dirname(os.path.abspath(__file__)), "blocks.py")
        + ", and it is the line split this reader reads a record through. "
        "This file ships beside it under `lib/`; a copy of one taken on its "
        "own is not a plugin"
    ) from missing

FENCE = "`" * 3
# The lines that open a block, each spelt as its own literal and none taken
# from `lib/fields.py#OPENER`, the one Owlery writes, so a change of the opener
# written changes no opener read
# (`apps/desktop/src/daemon/record-lines.ts#OPENERS_READ`).
OPENERS = (FENCE + "iadd", FENCE + "aicd")
WORDS = ("iadd", "aicd")
# The line that ends a block. CommonMark takes spaces and tabs alone after a
# closing run.
BLOCK_CLOSER = re.compile(r" {0,3}`{3,}[ \t]*")
# A fence's run and its info string, once the line's marks are taken off.
RUN = re.compile(r"(?P<run>`{3,}|~{3,})(?P<info>.*)", re.S)
# A line that reads as a block's field, below an opener that stands behind
# something.
FIELD_LOOKING = re.compile(r"[A-Za-z][A-Za-z-]*:(?: |\Z)")

NO_CLOSER = (
    "the block opened here has no closing line above the next block or the end "
    "of the file: end it with a line of three backticks"
)
MISPLACED = (
    "something stands before the opener of a block on this line: write each "
    "line of a block at the line's start, and quote an example in a fence of "
    "four backticks that opens at the line's start"
)
IN_COMMENT = (
    "the block may be commented out, since an HTML comment opens at line "
    "{comment} and ends below this line: delete the comment, or end it above "
    "the block"
)
MAY_BE_EXAMPLE = (
    "the block may be an example, since the fence of three backticks at line "
    "{above} does not close above it and the one at line {below} can be its "
    "end: close the first above the block or delete the one that is not "
    "meant, and quote an example in a fence of four backticks that opens at "
    "the line's start"
)
IN_LIST_FENCE = (
    "the block may be an example, since it stands in the longer fence that "
    "opens at line {fence} in a list or behind more than three spaces: move "
    "the block out of that fence, or, for an example, open the fence at the "
    "line's start"
)
IN_ODD_FENCE = (
    "the block may be the record's own, since it stands in the longer fence "
    "that opens at line {fence} and a longer fence at line {odd} has no other "
    "to pair with: delete the longer fence that is not meant, or close it"
)

# A fence line's run: its character, its length, its info string, whether that
# is blank, whether a list mark stands before it, how far it is indented, and
# whether it stands behind more than CommonMark's three spaces.
Run = collections.namedtuple("Run", "character length info bare marked width shifted")
# What a record's lines hold, each line by its 0-based index. `blocks` holds
# `(first, last)`, the opener and the closer of each block that is the
# record's own, in order; `refusals` `(index, why)` of each opener refused for
# where it stands; `notices` each fence whose word is an opener's and whose
# line is no opener; and `shown` the lines with every quotation and every
# closed fence of prose blanked, where a reader looks for headings. A block's
# own lines stay in `shown`: none of them that reads as a field is a heading.
RecordLines = collections.namedtuple("RecordLines", "blocks refusals notices shown")


def _run_of(line):
    """The fence run LINE opens with past its indentation and its list marks,
    or None: a line behind `>` is a quotation, and a run of backticks whose
    info string holds a backtick is a code span."""
    prefix = blocks.CONTAINER.match(line).group(0)
    found = RUN.fullmatch(line, len(prefix))
    if found is None or ">" in prefix:
        return None
    run, info = found["run"], found["info"]
    if run[0] == "`" and "`" in info:
        return None
    width = 0
    for ch in prefix:
        width += 4 - width % 4 if ch == "\t" else 1
    marked = bool(prefix.strip(" \t"))
    bare = not info.strip(" \t")
    return Run(run[0], len(run), info, bare, marked, width, marked or width > 3)


def _closes(run, opener):
    """Whether RUN closes the fence that the run OPENER opened: no list mark
    before it, and no more than three columns past where a fence behind a
    mark or an indent stands."""
    return (
        run.character == opener.character
        and run.length >= opener.length
        and run.bare
        and not run.marked
        and run.width <= (opener.width if opener.shifted else 0) + 3
    )


def _is_short(run):
    """Whether RUN is one of three backticks, the fence prose uses, whose
    lines quote no block."""
    return run is not None and run.character == "`" and run.length == len(FENCE)


def _is_word(run):
    """Whether the first word of RUN's info string is an opener's, in any
    case of its letters."""
    words = run.info.split()
    return bool(words) and words[0].casefold() in WORDS


def _misplaced(lines, runs, index, in_fence):
    """Whether an opener stands on the line at INDEX behind something. Past
    white space or a list mark it is one whatever its word's case, and past
    any other text or a `>` only where the line below reads as its field,
    since prose names an opener too."""
    line, run = lines[index], runs[index]
    if line in OPENERS:
        return False
    if _is_short(run) and (run.marked or run.width > 0) and _is_word(run):
        return True
    ended = line.rstrip()
    opener = next((each for each in OPENERS if ended.endswith(each)), None)
    if opener is None:
        return False
    before = ended[: -len(opener)]
    if not before or before.endswith("`"):
        return False
    if not before.strip():
        return True
    below = lines[index + 1].lstrip() if index + 1 < len(lines) else ""
    return not in_fence and FIELD_LOOKING.match(below) is not None


def _short_ends(runs, first, stop):
    """`{opener: closer}` of the fences of three backticks among RUNS from
    FIRST up to STOP. A fence that names a language opens one inside another,
    so a fence left open above a closed one does not take its closing line."""
    ends, stack = {}, []
    for index in range(first, stop):
        run = runs[index]
        if run is None or not _is_short(run):
            continue
        if not stack or not run.bare or run.marked:
            stack.append(index)
        elif _closes(run, runs[stack[-1]]):
            ends[stack.pop()] = index
    return ends


def record_lines(lines):
    """`RecordLines` of LINES, a record's, each without its line end."""
    count = len(lines)
    runs = [_run_of(line) for line in lines]
    # For each line, the first line from it on that opens a block, the first
    # that ends a comment, and the first that can close a longer fence.
    next_opener, next_end = [count] * (count + 1), [count] * (count + 1)
    next_bare = [count] * (count + 1)
    for index in range(count - 1, -1, -1):
        opens = lines[index] in OPENERS
        next_opener[index] = index if opens else next_opener[index + 1]
        ends = blocks.CLOSER in lines[index]
        next_end[index] = index if ends else next_end[index + 1]
        run = runs[index]
        bare = run is not None and run.bare and not run.marked and not _is_short(run)
        next_bare[index] = index if bare else next_bare[index + 1]

    # `[first, last, why]` of each block, WHY None where it is read.
    placed, refusals, notices, shown = [], [], [], list(lines)
    # Each quotation that holds an opener, and each longer fence at a line's
    # start that never closes and could close another.
    quotations, strays = [], []

    def hide(first, last, asks):
        for index in range(first, last + 1):
            shown[index] = ""
            if asks and index > first and _misplaced(lines, runs, index, True):
                refusals.append((index, MISPLACED))

    # The last comment and the last longer fence behind a mark that hold an
    # opener, each `(first, last)`.
    comment = list_fence = (-1, -1)
    # The line of the short fence left open above, or None, and the block
    # below it that a bare fence before the next block would make an example.
    above, candidate = None, None
    # The closer of each short fence that has one above the block at `stop`.
    ends, ends_stop = {}, -1
    index = 0
    while index < count:
        line, run = lines[index], runs[index]
        if line in OPENERS:
            stop = next_opener[index + 1]
            last = next(
                (n for n in range(index + 1, stop) if BLOCK_CLOSER.fullmatch(lines[n])),
                None,
            )
            if last is None:
                placed.append([index, index, NO_CLOSER])
                candidate = None
                index += 1
                continue
            why = None
            if index < comment[1]:
                why = IN_COMMENT.format(comment=comment[0] + 1)
            elif index < list_fence[1]:
                why = IN_LIST_FENCE.format(fence=list_fence[0] + 1)
            placed.append([index, last, why])
            candidate = None if above is None else placed[-1]
            index = last + 1
            continue
        if line.lstrip().startswith(blocks.OPENER):
            last = next_end[index]
            if last == count:
                index += 1
            elif next_opener[index] < last:
                comment = (index, last)
                index += 1
            else:
                refusals.extend(
                    (n, MISPLACED)
                    for n in range(index, last + 1)
                    if _misplaced(lines, runs, n, True)
                )
                index = last + 1
            continue
        if run is not None and not _is_short(run):
            if _is_word(run):
                notices.append(index)
            last = next_bare[index + 1]
            while last < count and not _closes(runs[last], run):
                last = next_bare[last + 1]
            holds = next_opener[index] < last
            if last == count:
                if not run.shifted and run.bare:
                    strays.append((index, run.character))
                index += 1
            elif run.shifted and holds:
                if last > list_fence[1]:
                    list_fence = (index, last)
                index += 1
            else:
                hide(index, last, run.shifted)
                if holds:
                    quotations.append((index, last, run))
                index = last + 1
            continue
        if _misplaced(lines, runs, index, False):
            refusals.append((index, MISPLACED))
        elif run is not None and _is_word(run):
            notices.append(index)
        if run is not None:
            if next_opener[index] != ends_stop:
                ends_stop = next_opener[index]
                ends = _short_ends(runs, index, ends_stop)
            last = ends.get(index)
            if last is not None:
                hide(index, last, True)
                index = last + 1
                continue
            if candidate is not None and run.bare and not run.marked:
                if candidate[2] is None:
                    candidate[2] = MAY_BE_EXAMPLE.format(
                        above=above + 1, below=index + 1
                    )
                above = candidate = None
            else:
                above = index
        index += 1

    for first, last, run in quotations:
        # A longer fence below that nothing closes, or one inside that would
        # have opened another, says that one of them was left open, so what
        # stands between the two may be the record's own.
        odd = next((n for n, ch in strays if n > last and ch == run.character), None)
        if odd is None:
            odd = next(
                (
                    n
                    for n in range(first + 1, last)
                    if runs[n] is not None
                    and not runs[n].shifted
                    and not runs[n].bare
                    and runs[n].character == run.character
                    and runs[n].length >= run.length
                ),
                None,
            )
        if odd is None:
            continue
        at = next_opener[first]
        while at < last:
            refusals.append((at, IN_ODD_FENCE.format(fence=first + 1, odd=odd + 1)))
            at = next_opener[at + 1]
    refusals.extend((first, why) for first, _last, why in placed if why is not None)
    return RecordLines(
        [(first, last) for first, last, why in placed if why is None],
        sorted(refusals),
        notices,
        shown,
    )


def shown_lines(text):
    """The lines of TEXT, a record's, that a reader looks for headings in
    (`RecordLines.shown`)."""
    return record_lines(blocks.gfm_lines(text or "")).shown
