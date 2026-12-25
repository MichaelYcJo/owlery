#!/usr/bin/env python3
"""rule_changes — the one reader of a design's `## Rule changes` section.

The grammar is `skills/settle/rule-changes.md` *Rule changes*. `GRAMMAR` below is
the one spelling of its operations in code; the item lines, their fields and
the no-change block are spelt once in `lib/items.py`. `parse` reads a section
into operations, refusing at its line any operation that does not match
whole. It reads operations that stand in a code fence as the same operations
with none, and names a section that holds no operation, such as the table the
AgenticSeal plugin writes, without refusing it for holding none. It also
names, without refusing it, a line that opens like one of the section's forms
and is not it.
Each operation carries its fields' lines at their lines in the design
(`Op.lines`), by which `skills/code-review/scripts/chain_check.py` names a
check line inside a `to` at its line, and `section_lines` finds a
section's lines in a document.
`pending` reads the designs not yet settled, and `removed_by` says which of
their `remove` items with no `from` takes a line's section out, for the two
readers that excuse such a line: `.github/scripts/rules.py` and
`tests/behaviour/test_a_cited_section_stands_in_its_file.py`.
`literals`, `pins` and `copies` say what an operation takes out of a test
and what its `to` repeats of another rule document, over texts their caller
hands them, for `chain_check.py` to name as notices; a copy is read
through `passages.py`, the paste check's reader, loaded on first use.
This module places no operation and writes no file.

Headings and fences are read through `lib/lines.py` (`live_lines`,
`heading_level`, `liveness`, `blank_fences`, `comment_lines`) and a text's
lines through `lib/blocks.py#gfm_lines`, each loaded on first use, so this
module spells no fence or heading rule of its own. A design is a
record and carries no HTML comment, so `parse` reads it with no comment
state and refuses a section line that begins with `<!--`; `headings`
keeps the comment state for `section_lines`, which reads the policy
documents.
"""

import ast
import collections
import glob
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# `lib/` first on `sys.path`, where `lib/sibling.py` is imported from; the
# import stands in each getter below, at the module's first use, so a copy
# of this script taken on its own loads nothing until it is asked to read.
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "lib"))
# The modules this reads, each as `lib/sibling.py#load` names it.
READER = "lib/lines.py"
GRAMMAR_READER = "lib/items.py"
BLOCKS = "lib/blocks.py"
FIELDS = "lib/fields.py"
PASSAGES = "skills/settle/scripts/passages.py"

HEADING = "Rule changes"
# Each operation's fields: (required, optional). The item lines, their fields
# and the no-change block are `lib/items.py`'s (`items`, `field_values`,
# `nothing_block`).
GRAMMAR = {
    "add": (("file", "to"), ("section",)),
    "change": (("file", "section", "from", "to"), ()),
    "remove": (("file", "section"), ("from",)),
}

# `lines` maps each field's name to its value's lines as they land, each
# with its line in the design: `[(line number, text)]`, whose texts joined
# with `\n` are the value `old`, `new`, `file` or `section` holds.
Op = collections.namedtuple("Op", "kind file section old new line lines")
# `ops` is None where the design has no section, and `[]` with no error
# where it holds the no-change block or no operation; `errors` is
# `[(line, reason)]`; `unread` is `[(line, why)]` for a section that holds no
# operation, at its heading, and for each line that opens like one of the
# section's forms and is not it, which decide nothing (`parse`).
Parsed = collections.namedtuple("Parsed", "ops errors unread")
# What `parse` says of a heading near `## Rule changes`, at its line.
NEAR_HEADING = (
    "`{written}` opens like `## {heading}` and is not it, so it is another "
    "section and none of its lines were read; the one heading read is "
    "`## {heading}`, spelt exactly so"
)
# What `parse` says of a section that holds no operation, at its heading.
NO_OPERATION = (
    "`## Rule changes` holds no operation, so nothing of it was read as one. An "
    "operation opens with a line `- add`, `- change`, `- remove` or `- nothing` "
    "of its own. What the section says, such as the table or the sentence the "
    "AgenticSeal plugin writes, is for the proofer and the settler to read. "
    "{first}"
)
SECOND_SECTION = "a second `## Rule changes`"
INSIDE_SPAN = (
    "this line begins inside a code span an earlier line opened, "
    "and settle would drop it: close each span on the line that "
    "opens it"
)


def reader():
    """`lib/lines.py`, the line reader, loaded on first use."""
    import sibling

    return sibling.load(READER)


def grammar():
    """`lib/items.py`, the reader of a section's items and of the no-change
    block, loaded on first use."""
    import sibling

    return sibling.load(GRAMMAR_READER)


def blocks():
    """`lib/blocks.py`, whose `gfm_lines` splits a text where GFM ends a
    line, loaded on first use."""
    import sibling

    return sibling.load(BLOCKS)


def fields():
    """`lib/fields.py`, whose `COMMENT_LINE` is what a reader of a record says
    of a line that opens an HTML comment, loaded on first use."""
    import sibling

    return sibling.load(FIELDS)


def passages():
    """`passages.py`, the paste check's reader, loaded on first use."""
    import sibling

    return sibling.load(PASSAGES)


def heading_text(line):
    """A heading line's text, without its `#` runs, trimmed."""
    text = line.strip().lstrip("#").strip()
    return re.sub(r"(^|\s+)#+\s*$", "", text).strip()


def headings(lines, comments=True):
    """`[(index, level, text)]` for every live heading in LINES. `comments`
    is `live_lines`'s: `parse` reads a design with none."""
    r = reader()
    out = []
    for n, (line, live) in enumerate(r.live_lines(lines, comments=comments)):
        level = r.heading_level(line) if live else None
        if level is not None:
            out.append((n, level, heading_text(line)))
    return out


def letters(text):
    """TEXT's letters, case folded. A heading whose letters are those of
    `HEADING` and that is not `## HEADING` is a near miss of it."""
    return re.sub(r"[^a-z]", "", text.casefold())


def of_the_markdown(reason):
    """Whether REASON, an error of `parse`, refuses the Markdown the section
    stands in and no operation of it: a comment line, a fence that never
    closes, a code span that crosses lines, or a second section."""
    f = fields()
    return reason in (f.COMMENT_LINE, f.UNCLOSED, INSIDE_SPAN, SECOND_SECTION)


def without_fences(numbered):
    """NUMBERED, the section's `[(line number, line)]`, with the two lines of
    each fence that holds operations taken out.

    Such a fence opens at the start of its line, closes, and its first line of
    text opens an item. The form shows its examples in fences, and a framer
    that copies one with its fence wrote operations. One fence is taken at a
    time and the rest read again, so what is left reads as a section that
    never held the fences. Where the section ends was read with them in place,
    so a heading a fence holds ends nothing: it is a line of the section, which
    the items refuse."""
    r, item = reader(), grammar().ITEM_RE
    while True:
        lines = [line for _, line in numbered]
        fence = next(
            (
                (first, last)
                for first, last in r.fence_spans(lines)
                if last is not None
                and lines[first][:1] in "`~"
                and item.match(
                    next((s for s in lines[first + 1 : last] if s.strip()), "")
                )
            ),
            None,
        )
        if fence is None:
            return numbered
        numbered = [entry for n, entry in enumerate(numbered) if n not in fence]


def parse(text, policy_root):
    """The `## Rule changes` section of a design's TEXT, as a `Parsed`; each
    `file` is a `.md` of the directory POLICY_ROOT or of one group directory
    directly in it, `<policy root>/<name>.md` or
    `<policy root>/<group>/<name>.md`.

    The section is read under `## Rule changes` alone. A heading at any
    level whose letters, case folded, are that heading's, that is not it and
    that stands outside the section is another section: none of its lines
    is read, nothing is refused for it, and it goes to `unread` at its line
    (`NEAR_HEADING`), so the settle reads the design whole. Such a heading
    below level 2 inside the section is a line of the section, refused as
    the items refuse a line outside them where the section holds a line of the
    form, and is not named.

    Operations in a code fence are read as with none (`without_fences`), each
    at its own line of TEXT. A section holds no operation where no line of it,
    in a fence or out of one, is one of the form's: an operation's line in its
    own spelling, or a line that opens with a field's name, `why` apart. It goes
    to `unread` at its heading (`NO_OPERATION`), with its first line quoted, and
    is not refused for holding none, an empty section among them. Any other
    section is held to the form whole. A section with a comment line, or with a
    fence that never closes, is refused whatever else it holds, since either
    hides lines from the reader. In a section that holds an operation, a first line that
    opens like the no-change block and is not it goes to `unread` too
    (`lib/items.py#unread_block`), beside the refusal the items give it.
    Whether any of these meant the form is the judgment of the agent that
    reads the design."""
    r, g = reader(), grammar()
    lines = blocks().gfm_lines(text)
    marks = headings(lines, comments=False)
    found = [(n, lv) for n, lv, t in marks if lv == 2 and t == HEADING]
    # A section runs to the next heading of level 2 or higher, so a heading
    # below level 2 inside one is a line of it, read as any other line of the
    # section is, and not named.
    inside = set()
    for start, _ in found:
        end = next((n for n, lv, _ in marks if n > start and lv <= 2), len(lines))
        inside.update(range(start + 1, end))
    unread = [
        (n + 1, NEAR_HEADING.format(written=lines[n].strip(), heading=HEADING))
        for n, lv, t in marks
        if letters(t) == letters(HEADING) and (n, lv) not in found and n not in inside
    ]

    def done(ops, errors):
        return Parsed(ops, errors, unread)

    if not found:
        return done(None, [])
    if len(found) > 1:
        return done([], [(found[1][0] + 1, SECOND_SECTION)])
    start = found[0][0]
    end = next((n for n, lv, _ in marks if n > start and lv <= 2), len(lines))
    # From here on LINES are the section's, below its heading, and `at` gives
    # the line of TEXT each one is.
    numbered = without_fences(list(enumerate(lines, 1))[start + 1 : end])
    at = [no for no, _ in numbered]
    lines = [line for _, line in numbered]
    live = [flag for _, flag in r.live_lines(lines, comments=False)]
    # `live_lines` ANDs two readings, here with no comment state, since a
    # design carries no comment. In this one a code span never leaves
    # its line, so a line dead here is in a fence and is skipped. A fence's
    # opener is live, so a fence `without_fences` left in a section that holds
    # an operation is refused at that line, as the items refuse any line that is
    # none of theirs. A line live here and dead in `live` begins inside a code
    # span an earlier line opened, and is refused, before a line
    # beginning with `<!--` is, since an opener inside a span is text.
    literal = r.liveness(lines, spans_cross_lines=False, comments=False)
    commented = set(r.comment_lines(r.blank_fences(lines)))
    unclosed = [n for n, last in r.fence_spans(lines) if last is None]
    # The lines that are the form's in its own spelling. Whether any other line
    # meant an operation is read from its words, which is no script's to do.
    kinds = "|".join([*GRAMMAR, g.NOTHING])
    names = "|".join({name for need, may in GRAMMAR.values() for name in need + may})
    own = re.compile(rf"- (?:{kinds})\s*$|\s*(?:{names}):(?:\s|$)")
    if (
        not unclosed
        and not commented
        and not any(own.match(line) for line in lines)
    ):
        first = next((line for line in lines if line.strip()), None)
        said = (
            "The section is empty"
            if first is None
            else f"The section's first line reads: {first.strip()[:80]}"
        )
        unread.append((start + 1, NO_OPERATION.format(first=said)))
        return done([], [])

    body = []
    for n in range(len(lines)):
        if literal[n] and not live[n]:
            return done([], [(at[n], INSIDE_SPAN)])
        if n in commented:
            return done([], [(at[n], fields().COMMENT_LINE)])
        if n in unclosed:
            return done([], [(at[n], fields().UNCLOSED)])
        if not literal[n]:
            continue
        body.append((at[n], lines[n]))
    while body and not body[-1][1].strip():
        body.pop()
    while body and not body[0][1].strip():
        body.pop(0)

    block = g.nothing_block(body)
    if block is not None:
        return done([], block)
    # A first line that opens like the block and is not it is read as the
    # items read it, and named.
    near = g.unread_block(body)
    if near is not None:
        unread.append(near)

    ops, error = g.items(body)
    # An item's kind is judged before a later line's error, in line order.
    for item in ops:
        if item["kind"] == g.NOTHING:
            error = (item["line"], f"`- {g.NOTHING}` is the section's one item")
        elif item["kind"] not in GRAMMAR:
            kinds = ", ".join([*GRAMMAR, g.NOTHING])
            error = (item["line"], f"`{item['kind']}` is not one of {kinds}")
        else:
            continue
        break
    if error:
        return done([], [error])

    out = []
    numbers = [no for no, _ in body]
    for item in ops:
        values, error = g.field_values(item, *GRAMMAR[item["kind"]])
        file = (values or {}).get("file", "")
        # No separator of either system and no drive colon in a name, so a
        # value joins to one file on every platform: at the top level, or in
        # one group directory that is neither `.` nor `..`.
        placed = re.fullmatch(
            re.escape(policy_root) + r"/(?:([^/\\:]+)/)?[^/\\:]+\.md", file
        )
        if not error and (not placed or placed.group(1) in (".", "..")):
            error = (
                item["line"],
                f"`{file}` is not a `.md` of {policy_root}/ or of one group "
                "directory in it",
            )
        if error:
            return done([], [error])
        out.append(
            Op(
                item["kind"],
                file,
                values.get("section"),
                values.get("from"),
                values.get("to"),
                item["line"],
                {
                    name: value_lines(numbers, first, parts)
                    for name, (first, parts) in item["fields"].items()
                },
            )
        )
    return done(out, [])


def value_lines(numbers, first, parts):
    """`[(line number, text)]` for one field whose value lines are PARTS, the
    first at line FIRST, NUMBERS being the line numbers of the section's body
    in order, a fence's two lines taken out: each part takes the number of its body line, and the leading
    empty parts and the trailing blank ones are dropped and the last part's
    end trimmed, as `lib/items.py#field_values` strips its value."""
    at = numbers.index(first)
    lines = list(zip(numbers[at : at + len(parts)], parts))
    while lines and lines[0][1] == "":
        lines.pop(0)
    while lines and not lines[-1][1].strip():
        lines.pop()
    if lines:
        lines[-1] = (lines[-1][0], lines[-1][1].rstrip())
    return lines


# --- where an operation's text stands in a document ---------------------------


def pattern(old):
    """OLD as a pattern: whitespace runs collapsed, and no match inside a word.
    `copies` finds an operation's `from` in a document with it."""
    words = old.split()
    pat = r"\s+".join(re.escape(w) for w in words)
    if re.match(r"\w", words[0]):
        pat = r"(?<!\w)" + pat
    if re.search(r"\w$", words[-1]):
        pat += r"(?!\w)"
    return re.compile(pat)


def section_lines(text, section):
    """`((first, last), None)`: the lines, counted from 1, that SECTION spans
    in TEXT, from its heading to its last line of text before the next
    heading of its level or higher, and the whole document where SECTION is
    None; or `(None, why)` where the document is absent or the heading is not
    there once. Headings are read through `headings`, with the comment state
    a policy document keeps."""
    if text is None:
        return None, "the document is not in the tree"
    lines = blocks().gfm_lines(text)
    if section is None:
        return (1, len(lines)), None
    marks = headings(lines)
    at = [(n, lv) for n, lv, t in marks if t == section]
    if not at:
        return None, f"no heading `{section}`"
    if len(at) > 1:
        return None, f"heading `{section}` appears {len(at)} times"
    h, level = at[0]
    end = next((n for n, lv, _ in marks if n > h and lv <= level), len(lines))
    while end > h + 1 and not lines[end - 1].strip():
        end -= 1
    return (h + 1, end), None


# --- what an operation takes out of a test and repeats of a document ----------

# A string constant of a test reads as a pin of a rule's text from this many
# words. At three words the 0.27.1 settle's record names 44 pins against 26,
# and none more of the literals that failed.
LITERAL_WORDS = 4


def _collapsed(text):
    return " ".join(text.split())


def literals(source):
    """`[(line, text)]` for each string constant of the Python SOURCE that is
    no docstring and holds at least `LITERAL_WORDS` words, its whitespace runs
    collapsed to one space, at the line it starts on. An implicit
    concatenation is one constant, as the parser joins it. Raises the
    parser's SyntaxError or ValueError where SOURCE does not parse; naming
    that file is the caller's."""
    tree = ast.parse(source)
    docstrings = set()
    for node in ast.walk(tree):
        if isinstance(
            node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)
        ):
            first = node.body[0] if node.body else None
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant):
                docstrings.add(id(first.value))
    found = set()
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Constant)
            and isinstance(node.value, str)
            and id(node) not in docstrings
        ):
            text = _collapsed(node.value)
            if len(text.split()) >= LITERAL_WORDS:
                found.add((node.lineno, text))
    return sorted(found)


def pins(op, taken, found):
    """The entries of FOUND, `[(path, line, text)]` as `literals` gives a
    test file's, whose text stands in TAKEN and not in OP's `to`, both with
    their whitespace runs collapsed. TAKEN is what OP takes out of the policy
    root: its `from`, or for a `remove` with no `from` its section's text;
    None where it takes out nothing."""
    if not taken:
        return []
    taken, kept = _collapsed(taken), _collapsed(op.new or "")
    return [f for f in found if f[2] in taken and f[2] not in kept]


def copies(op, texts, gone=None):
    """`[(path, count, run)]` for each rule document of TEXTS, `{path: text}`,
    other than OP's file, that shares a run of `passages.py#WINDOW` words with
    OP's `to`, read as `passages.py#words` reads both: the number of distinct
    runs shared and the first of them in the `to`'s order. GONE, `{path:
    [(text, put)]}`, is what the same design's operations do to each
    document, all three kinds the parser reads applied before the runs are
    counted. A `change` gives its `from` and its `to`: the `from` is found
    once by `pattern`, across any wrapping, and replaced by the `to`, and a
    `to` whose `from` is not in the document yet, standing in another
    pending design's `to`, is put at its end. A `remove` gives its text and
    None, and the text is taken out. An `add` gives None and its `to`, put at
    the document's end. So a passage the design moves leaves no copy where
    it took it from, a passage a `change` keeps in its `to` is still a copy
    there, and one passage two `add`s put into two documents is a copy in
    each. A run that would span a `to` put at a document's end and the words
    the settle places around it is not counted. [] for an operation with no
    `to`, or whose file `passages.py#in_corpus` leaves out."""
    p = passages()
    if op.new is None or not p.in_corpus(op.file):
        return []
    said = p.words(op.new)
    order = [" ".join(said[i : i + p.WINDOW]) for i in range(len(said) - p.WINDOW + 1)]
    out = []
    for path in sorted(texts):
        if path == op.file or not p.in_corpus(path):
            continue
        text = texts[path]
        for taken, put in (gone or {}).get(path, ()):
            found = 0
            if taken and taken.split():
                # A function, so a backslash in PUT is text, not a group.
                text, found = pattern(taken).subn(
                    lambda _m, put=put: f"\n{put or ''}\n", text, count=1
                )
            if not found and put:
                text = f"{text}\n{put}\n"
        shared = p.windows(p.words(text)).intersection(order)
        if shared:
            out.append((path, len(shared), next(r for r in order if r in shared)))
    return out


# --- the pending designs, not yet settled -------------------------------------


def pending(home, policy_root):
    """`[(Op, work item directory)]` for every item of a pending `## Rule
    changes`: each `frame/design.md` under `<home>/threads/`, HOME the
    `agentory/` root, read through `parse` against POLICY_ROOT. The directory
    is named `<name>/threads/<id>/`, NAME being HOME's own. A design that
    cannot be read as UTF-8, or a section `parse` refuses, gives no item."""
    found = []
    pattern = os.path.join(glob.escape(home), THREADS, "*", *DESIGN.split("/"))
    for path in sorted(glob.glob(pattern)):
        try:
            with open(path, encoding="utf-8") as handle:
                text = handle.read()
        except (OSError, UnicodeDecodeError):
            continue
        work_item = os.path.basename(os.path.dirname(os.path.dirname(path)))
        item = f"{os.path.basename(home)}/{THREADS}/{work_item}/"
        found += [(o, item) for o in parse(text, policy_root).ops or []]
    return found


def removed_by(items, rel, text, line):
    """The work item directory of the first of ITEMS, as `pending` gives
    them, that is a `remove` with no `from` whose section of REL holds LINE,
    REL's text being TEXT; or None. That section leaves at the settle. An
    item whose `from` holds the line is not read here."""
    for o, item in items:
        if o.file != rel or o.kind != "remove" or o.old is not None:
            continue
        span, _ = section_lines(text, o.section)
        if span and span[0] <= line <= span[1]:
            return item
    return None


# A thread's design, relative to its directory: `lib/optin.py#DESIGN`.
DESIGN = "frame/design.md"
# The sub-directory of the root that holds the threads: `lib/optin.py#WORK_ITEMS`.
THREADS = "threads"
