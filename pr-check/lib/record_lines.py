"""Where the blocks of a work item's record stand among the lines of its
prose.

A record is prose an agent or a person wrote with blocks in it. One rule finds
them: a block is read only where Markdown has no fence open at its line.

  a block       opens at a line that is an opener whole (`OPENERS`), and ends
                at the first line below that closes a fence of three backticks
  a quotation   gives nothing and refuses nothing: a fence of four or more
                backticks, or of tildes, that stands in no list and closes
                below, and a line behind `>`. Where a line in that fence pairs
                with none, where the fence opens at a line that may end one of
                a list, or where a fence of the text never closes, each block
                in it is refused, since it may be the record's own
  prose         changes nothing of the blocks below it: a fence that closes
                above them as Markdown pairs fences (`_fences`), a comment that
                holds no block, and HTML, but for the kind whose text Markdown
                shows as it is written: `<pre>`, `<script>`, `<style>` and
                `<textarea>`, up to the line that holds the closing tag of one
                of the four, or to the text's end where none does. No fence
                opens in it
  refused       a block at its opener, with every other block read as before:
                one that stands in any other fence, whether the fence closes or
                not; one inside a comment or such HTML; one that never closes;
                and one that Markdown shows, where a fence may have been opened wrongly or
                ended too early above it: above a bare fence that never closes,
                which may be that fence's end, and where a list's end alone
                parts it from a fence whose closing line stands below it. So is
                an opener with something before it on its line, and, where
                nothing else is refused, a fence in no list that never closes
                and such HTML that never ends, since Owlery writes blocks below
                what stands. A finding lost
                with no word, or an example taken for a close, costs more than a
                record that is refused

Two longer fences that hold a block with nothing odd about them are a
quotation, though a writer may have left both open: the text says nothing of
it (`chain_check.py#skipped_findings` asks one thing more of a round's record,
the numbers of its findings).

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
import types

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
# A list mark with the white space behind it.
MARK = re.compile(r"[^ \t]+[ \t]*")
# The line that opens HTML whose text Markdown shows as it is written, and a
# line that ends it, by the closing tag of any of the four. No other letter of
# Unicode stands for one of a tag's.
RAW_OPENER = re.compile(r" {0,3}<(?:pre|script|style|textarea)(?:[ \t>]|\Z)", re.I | re.A)
RAW_CLOSER = re.compile(r"</(?:pre|script|style|textarea)>", re.I | re.A)
# A tag behind nothing but a line's marks, or other HTML there that is no comment:
# Markdown hands the lines below on as they are written, up to a blank one.
TAG_OPENER = re.compile(r"<(?!!--)")
# Such HTML that goes on past a blank line, and a line that may end it.
LONG_OPENER = re.compile(r"<(?:(?:pre|script|style|textarea)(?:[ \t>]|\Z)|[?!])", re.I | re.A)
LONG_CLOSER = re.compile(r"</(?:pre|script|style|textarea)>|\?>|\]\]>", re.I | re.A)
# A comment as a browser reads HTML: to the first end, which its opener may hold,
# or to the text's.
HTML_COMMENT = re.compile(r"<!(?=--).*?(?:-->|\Z)", re.S)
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
IN_HTML = (
    "the block may be an example, since the HTML that opens at line {html} "
    "shows its text as it is written and has not ended here: quote an example in "
    "a fence of four backticks that opens at the line's start and closes with "
    "four, and for the record's own block, end that HTML above it with its "
    "closing tag"
)
HTML_NEVER_ENDS = (
    "the HTML opened here shows its text as it is written and never ends, so a "
    "block written below it could not be read: end it with its closing tag, as "
    "`</pre>` ends `<pre>`, or delete it"
)
NEVER_CLOSES = (
    "the fence opened here never closes, so a block written below it could not "
    "be read: close it with as many marks as it opens with, or delete it"
)
MAY_BE_EXAMPLE = (
    "the block may be an example, since the fence at line {below} never closes "
    "and may be the end of one that was to open above the block: for an "
    "example, quote it in a fence of four backticks that opens at the line's "
    "start and closes with four, and for the record's own, delete the fence at "
    "line {below} or close it"
)
IN_FENCE = (
    "the block may be an example, since the fence at line {above} is still "
    "open here: close that fence above the block with as many marks as it "
    "opens with, or quote an example in a fence of four backticks that opens "
    "at the line's start and closes with four"
)
IN_ODD_FENCE = (
    "the block may be the record's own, since it stands in the longer fence "
    "that opens at line {fence} and the fence at line {odd} has no other to "
    "pair with: close each fence with as many marks as it opens with, or, for "
    "an example, close or delete the one at line {odd}"
)

# A fence line's run: its character, its length, its info string, whether that
# is blank, whether a list mark stands before it, and how far it is indented.
Run = collections.namedtuple("Run", "character length info bare marked width")
# What a record's lines hold, each line by its 0-based index. `blocks` holds
# `(first, last)`, the opener and the closer of each block that is the
# record's own, in order; `refusals` `(index, why)` of each opener refused for
# where it stands, or of the one fence or HTML refused because it never closes;
# `notices` each fence whose word is an opener's and whose line is no opener;
# `quotations` `(first, last)`, the fence of each quotation that holds an opener;
# `shown` the lines with every quotation and every closed fence of prose blanked,
# where a reader looks for headings; `closed` `(first, last)` of each fence
# blanked so; and `comments` `(first, last, lone)` of each comment that opens at a
# line's start outside every fence, the last the count of lines where none ends
# it, of each in a tag's HTML there, perhaps twice, and of each lone one. A comment is lone where no line below its own
# ends it: Markdown hands its HTML on as it is written and closes that HTML above
# any end, as with its list or at a blank line, so the page shows an end below as
# text and hides all that follows. A block's own lines stay in `shown`: none of
# them that reads as a field is a heading.
RecordLines = collections.namedtuple(
    "RecordLines", "blocks refusals notices quotations shown closed comments"
)


def _columns(prefix):
    """How many columns white space and marks take, a tab to the next multiple
    of four."""
    width = 0
    for ch in prefix:
        width += 4 - width % 4 if ch == "\t" else 1
    return width


def _run_of(line):
    """The fence run LINE opens with past its indentation and its list marks,
    or None: a line behind `>` is a quotation, and a run of backticks whose info
    string holds a backtick is a code span."""
    prefix = blocks.CONTAINER.match(line).group(0)
    found = RUN.fullmatch(line, len(prefix))
    if found is None or ">" in prefix:
        return None
    run, info = found["run"], found["info"]
    if run[0] == "`" and "`" in info:
        return None
    bare, marked = not info.strip(" \t"), bool(prefix.strip(" \t"))
    return Run(run[0], len(run), info, bare, marked, _columns(prefix))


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
    if not before:
        return False
    if not before.strip():
        return True
    below = lines[index + 1].lstrip() if index + 1 < len(lines) else ""
    return not in_fence and FIELD_LOOKING.match(below) is not None


def _closes(run, opener):
    """Whether RUN ends the fence that OPENER opened, wherever the two stand."""
    return (
        run is not None
        and run.bare
        and not run.marked
        and run.character == opener.character
        and run.length >= opener.length
    )


def _closed_below(lines, runs, opener, block):
    """Whether the next fence line below the block opened at line BLOCK closes
    the fence that OPENER opened."""
    count = len(lines)
    at = block + 1
    while at < count and not BLOCK_CLOSER.fullmatch(lines[at]):
        at += 1
    at += 1
    while at < count and runs[at] is None:
        at += 1
    return at < count and _closes(runs[at], opener)


def _fences(lines, runs, hidden_to):
    """`(fences, hidden)`: the fences of LINES as Markdown has them by their
    first line, each block among them, and the comments and the HTML that open
    at a line's start outside every fence, `{first: last}`, where HIDDEN_TO
    gives a last line for the first. No fence opens in either.

    A fence holds its `first` and its `last` line, the count of LINES where it
    never closes, its `run`, whether it stands in an item of a list (`listed`),
    and `ended`: the first line of a fence of a list that ends above this one's,
    where this one's opener would have closed it a few columns further in, so
    the writer may have meant it to, or None.

    A fence ends at the first bare run of its character below it that is as
    long, and one in a list also above the first line indented less than its
    item, so a closing line at the line's start opens a fence of its own there.
    Where that line opens a block and the next fence line below the block would
    close the fence, the fence may quote the block, and it ends at the block's
    opener. An item ends at each line indented less than its text, where
    Markdown goes on with it in a paragraph that is wrapped so."""
    fences, hidden = {}, {}
    # How far the text of each list item that is open is indented, and the
    # fence that is open with its own item's indent.
    items, fence, base = [0], None, 0
    past = -1
    for index, (line, run) in enumerate(zip(lines, runs, strict=True)):
        if index <= past or not line.strip():
            continue
        indent = _indent_of(line)
        ended = None
        if fence is not None and indent < base:
            quotes = line in OPENERS and _closed_below(lines, runs, fence.run, index)
            fence.last = index if quotes else index - 1
            if _closes(run, fence.run):
                ended = fence.first
            fence = None
        if fence is not None:
            if _closes(run, fence.run) and run.width <= base + 3:
                fence.last = index
                fence = None
            continue
        last = hidden_to(index)
        if last is not None:
            hidden[index] = past = last
            continue
        while indent < items[-1]:
            items.pop()
        # Each mark opens an item, and what stands behind a quote's mark opens
        # none of the text's own.
        marks = blocks.CONTAINER.match(line).group(0).split(">")[0]
        items += [_columns(marks[: mark.end()]) for mark in MARK.finditer(marks)]
        base = items[-1]
        if run is not None and run.width <= base + 3:
            fence = types.SimpleNamespace(
                first=index, last=len(lines), run=run, listed=base > 0, ended=ended
            )
            fences[index] = fence
    return fences, hidden


def _odd_in(lines, runs, fence):
    """The line that says FENCE, a longer one that closes, may be no quotation,
    or None: a fence of a list that its opener may have been meant to end, a
    line in it that would open another, or a fence of three backticks there that
    pairs with none. A fence closed with another length than its own leaves one
    of them."""
    if fence.ended is not None:
        return fence.ended
    alone = []
    for index in range(fence.first + 1, fence.last):
        run = runs[index]
        if run is None:
            continue
        if (
            not run.marked
            and run.width <= 3
            and run.character == fence.run.character
            and run.length >= fence.run.length
        ):
            return index
        if not _is_short(run):
            continue
        if alone and run.bare and not run.marked:
            alone.pop()
        else:
            alone.append(index)
    return next((n for n in alone if lines[n] not in OPENERS), None)


def _indent_of(line):
    """How many columns the white space at LINE's start takes."""
    return _columns(line[: len(line) - len(line.lstrip(" \t"))])


class _Hidden:
    """The comments and the HTML of LINES. `see` takes each line outside every
    fence, comment and HTML in turn, notes its `comments`, and gives the last line
    of the comment or HTML it opens, the count of LINES for HTML that never ends,
    or None."""

    def __init__(self, lines):
        self.lines, self.count, self.comments = lines, len(lines), []
        self.next_end = self._next(lambda line: blocks.CLOSER in line)
        self.next_raw_end = self._next(RAW_CLOSER.search)
        self.next_blank = self._next(lambda line: not line.strip())
        self.next_long_end = self._next(LONG_CLOSER.search)
        # The line below the HTML of a tag above, and whether an item of a list
        # above may be open.
        self.html_to, self.listed = -1, False

    def _next(self, holds):
        """For each line, the first from it on that HOLDS, or the count."""
        found = [self.count] * (self.count + 1)
        for index in range(self.count - 1, -1, -1):
            found[index] = index if holds(self.lines[index]) else found[index + 1]
        return found

    def _note(self, first, start, last):
        """Notes each comment of the HTML from the character START of the line
        FIRST on to the end of the line LAST that goes on below its own line, one
        still open at that end as a lone one."""
        html = "\n".join([self.lines[first][start:]] + self.lines[first + 1 : last + 1])
        for found in HTML_COMMENT.finditer(html):
            opens = first + html.count("\n", 0, found.start())
            ends = opens + found.group().count("\n")
            lone = not found.group().endswith(blocks.CLOSER)
            if lone or ends > opens:
                self.comments.append((opens, self.count if lone else ends, lone))

    def _outlives(self, first, last):
        """Whether a comment at a line's start outlives the item of a list that
        holds it, which ends at a line indented less, or with the text."""
        indent = _indent_of(self.lines[first])
        if last == self.count:
            return self.listed and indent > 0
        return self.listed and any(
            line.strip() and _indent_of(line) < indent for line in self.lines[first + 1 : last + 1]
        )

    def see(self, index):
        line = self.lines[index]
        marks = blocks.CONTAINER.match(line).group(0)
        if marks.strip(" \t>"):
            self.listed = True
        elif self.next_blank[index - 1] == index - 1 and not _indent_of(line):
            self.listed = False
        if RAW_OPENER.match(line):
            last = self.next_raw_end[index]
            if last < self.count:
                self._note(index, 0, last)
            return last
        tag = TAG_OPENER.match(line, len(marks))
        # One walk takes the whole of a tag's HTML, and another from a tag within it
        # would note nothing new.
        if tag and index >= self.html_to:
            self.html_to = self.next_blank[index]
            if LONG_OPENER.match(line, len(marks)):
                ends = min(self.next_long_end[index] + 1, self.count)
                self.html_to = max(self.html_to, ends)
            self._note(index, 0, self.html_to - 1)
        if not line.lstrip().startswith(blocks.OPENER):
            if tag or line.startswith(blocks.OPENER, len(marks)):
                self._note(index, 0, index)
            return None
        last = self.next_end[index]
        self.comments.append((index, last, self._outlives(index, last)))
        if last == self.count:
            return None
        # What stands behind the comment's end on its line, where another may open.
        self._note(last, self.lines[last].index(blocks.CLOSER) + len(blocks.CLOSER), last)
        return last


def record_lines(lines, above=0):
    """`RecordLines` of LINES, a record's, each without its line end. Where they
    are a part of a file, ABOVE of its lines stand above them, and what a refusal
    says names a line by its place in the file."""
    count = len(lines)
    runs = [_run_of(line) for line in lines]
    # For each line, the first line from it on that opens a block.
    next_opener = [count] * (count + 1)
    for index in range(count - 1, -1, -1):
        next_opener[index] = index if lines[index] in OPENERS else next_opener[index + 1]
    placed, refusals, notices, quotations, shown = [], [], [], [], list(lines)
    # A comment left open hides nothing, and HTML left open hides all below it.
    closed, seen = [], _Hidden(lines)
    fences, hidden = _fences(lines, runs, seen.see)
    # The fence that never closes, a block apart, which is refused by itself, and
    # whether it is bare, and may be the end of one that Markdown does not have
    # open there.
    never = next(
        (each for n, each in fences.items() if each.last == count and lines[n] not in OPENERS),
        None,
    )
    ends = never is not None and never.run.bare and not never.run.marked

    # The last comment or HTML above, `(first, last)`, and the last fence above
    # that never closes or holds a block it does not quote.
    hides, within = (-1, -1), None
    index = -1
    while index + 1 < count:
        index += 1
        line, run = lines[index], runs[index]
        inside = index < hides[1]
        if line in OPENERS:
            stop = next_opener[index + 1]
            last = next(
                (n for n in range(index + 1, stop) if BLOCK_CLOSER.fullmatch(lines[n])),
                None,
            )
            if last is None:
                refusals.append((index, NO_CLOSER))
                continue
            if inside and RAW_OPENER.match(lines[hides[0]]):
                refusals.append((index, IN_HTML.format(html=above + hides[0] + 1)))
            elif inside:
                refusals.append((index, IN_COMMENT.format(comment=above + hides[0] + 1)))
            elif within is not None and index <= within.last:
                refusals.append((index, IN_FENCE.format(above=above + within.first + 1)))
            elif ends:
                refusals.append((index, MAY_BE_EXAMPLE.format(below=above + never.first + 1)))
            else:
                placed.append((index, last))
            index = last
            continue
        if index in hidden:
            hides = (index, hidden[index])
        if (run is None or _is_short(run)) and _misplaced(lines, runs, index, inside):
            refusals.append((index, MISPLACED))
        elif run is not None and _is_word(run) and not inside:
            notices.append(index)
        fence = fences.get(index)
        if fence is None:
            continue
        quotes = not _is_short(run) and not fence.listed
        holds = next_opener[index] <= fence.last
        if fence.last == count or (holds and not quotes):
            within = fence
            continue
        closed.append((index, fence.last))
        for at in range(index, fence.last + 1):
            shown[at] = ""
            if not quotes and at > index and _misplaced(lines, runs, at, True):
                refusals.append((at, MISPLACED))
        if holds:
            quotations.append((index, fence.last))
            odd = _odd_in(lines, runs, fence)
            if odd is None and never is not None:
                odd = never.first
            at = next_opener[index]
            while odd is not None and at < fence.last:
                said = IN_ODD_FENCE.format(fence=above + index + 1, odd=above + odd + 1)
                refusals.append((at, said))
                at = next_opener[at + 1]
        index = fence.last
    # Owlery writes blocks below what stands, a close or the next run's verdict
    # among them, and each would be refused for this fence or this HTML. A fence
    # in a list ends at such a block.
    if not refusals:
        html = next((first for first, last in hidden.items() if last == count), None)
        if never is not None and not never.listed:
            refusals.append((never.first, NEVER_CLOSES))
        elif html is not None:
            refusals.append((html, HTML_NEVER_ENDS))
    comments = sorted(seen.comments, key=lambda comment: comment[0])
    return RecordLines(placed, refusals, notices, quotations, shown, closed, comments)


def shown_lines(text):
    """The lines of TEXT, a record's, that a reader looks for headings in
    (`RecordLines.shown`)."""
    return record_lines(blocks.gfm_lines(text or "")).shown
