"""The one reader and the one spelling of the `aicd` blocks a work item's
records hold their fields in.

A field a script reads in a round record, in `inspection.md`, in
`trail/gate.md` or in a step of `decisions.md` stands inside an `aicd` block and nowhere else. A block is a
fenced code block, by `lib/blocks.py#walk`, outside every other fence
and every HTML comment block, whose opener is a line of three backticks then
`iadd` or then `aicd` (the method's new name, AICD), with nothing before it
and nothing after it; the two openers are read alike and Owlery writes
`aicd`. It closes where
CommonMark closes it. Each line inside it is `<key>: <value>`, or `<key>:`
where the value's shape takes nothing, with the key spelt as `Kind` below
spells it; the first line's key names the block's kind among the kinds the
record holds. This module is the one statement of that grammar, and a
change to it is an edit here.

`read` returns each block whose every line parses, each refusal and each
notice, each refusal and notice at its 1-based line:

  refused   a line of a block that is not a field of its kind, a key over
            its count, a second key of a pair the kind holds one of, a
            line of a key a block holds any number of that stands out of its
            place in the kind's order or names a value a line of the block
            already named, a value that does not match its key's shape
            whole, a blank line, and a block lacking a key it holds one of (at its opener) or
            opening with no kind's key: the block is read no further and
            is not returned. Outside every block: a fence that never closes,
            at its opener, since a renderer hides every line after it; a
            line that begins `<!--`, since a record carries no HTML
            comment; and a fence line the walk cannot place, because a line
            above it opens an HTML block or a fence stands in a list item, a
            block quote or an indent: it opens no block, and `lib/blocks.py#walk`
            says below which of them the fences are still paired
  named     a fence outside every fence whose info string's first word,
            case folded, is `iadd` or `aicd`, and whose line is neither
            opener exactly: no block, and its lines are no fields. A notice changes
            no exit code

Nothing outside a block is a field, so no line of prose is classified, and
where a field is owed, its reader refuses its absence. Where a block stands
in a record and how many a record holds are its reader's rules
(`skills/code-review/scripts/chain_check.py`), since they turn on headings
this module does not read.

`assemble` is the one way a command writes a block: it builds the block from
`(key, value)` pairs and refuses pairs this reader would refuse.

Standard library only; it imports `blocks` beside it. `chain_check.py`
loads it through `lib/sibling.py`, as it loads `lib/routing.py`, and reads an
inspection's verdict blocks and a pull request body's inspection section
with it.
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
        + ", and it is the walk this reader reads a record's fences through. "
        "This file ships beside it under `lib/`; a copy of one taken on its "
        "own is not a plugin"
    ) from missing

# The info string, and the one line that opens a block.
# exempt from root_name: a fenced block's info string, which names no directory
FENCE = "`" * 3
# The one opener Owlery writes, apart from the openers it reads: each opener
# read is spelt as its own literal and none is taken from the written one, so
# a change of the opener written changes no opener read
# (`apps/desktop/src/daemon/record-blocks.ts#OPENERS_READ`).
OPENER = FENCE + "aicd"
INFOS = ("iadd", "aicd")
OPENERS = (FENCE + "iadd", FENCE + "aicd")
# A fence run, once a line's container markers are taken off.
FENCE_RUN = re.compile(r"`{3,}|~{3,}")
COMMENT_OPENER = "<" + "!--"

ONE, AT_MOST_ONE, ANY = "one", "at most one", "any number"

# The keys, each spelt as a line opens with it.
TARGET = "target:"
ORIGINAL = "original:"
SEVERITY = "severity:"
KIND = "kind:"
LOCATION = "location:"
EVIDENCE = "evidence:"
REGRESSION = "regression:"
REOPENS = "reopens:"
RECURS = "recurs:"
VERDICT = "verdict:"
ANSWER = "answer:"
CONFIRMS = "confirms:"
INSPECTION_VERDICT = "Verdict:"
BUILT_BY = "built-by:"
INSPECTED_BY = "inspected-by:"
MODEL = "model:"
RULES = "rules:"
WORKFLOW = "workflow:"
INSPECTOR = "inspector:"
RUN = "run:"
GREW = "grew:"
ON_BASE = "on-base:"
ON_BASE_BY_HAND = "on-base-by-hand:"
PLUGIN = "plugin:"
CHECK = "check:"
STEP = "step:"
DOES = "does:"
HOW = "how:"
GROUNDS = "grounds:"
BY = "by:"
STATE = "state:"

# The inspector's three verdict words.
CLEARED = "cleared"
WITHHELD = "withheld"
UNDECIDED = "undecided"

# The six values of a finding's `kind:` line, each spelt as the line holds it:
# which of a round's reads found the finding. AgenticSeal 0.45.0's reader
# takes the same six, so a record its gate reads, this check reads.
FINDING_KINDS = (
    "promise not shown",
    "handover mismatch",
    "decision changed",
    "frame gap",
    "unforeseen defect",
    "acted-on record",
)

COMMIT = r"[0-9a-f]{7,40}"
# A session's id as a verdict block names it: one word that holds no comma.
SESSION = r"[^\s,]+"
# The name of a session that built the work: the id of a session the daemon
# started, or `the session` for one a person drove, whose id it does not keep.
THE_SESSION = "the session"
BUILDER = rf"(?:{THE_SESSION}|{SESSION})"
BUILDERS_JOIN = ", "
PATH = r"`[^`\s:/#][^`\s:#]*"
SPAN = r"(?::[0-9]+(?:-[0-9]+)?)?"


class Spec:
    """One key of a kind: the shape its value matches whole, how many a
    block holds, and what a refusal of its value says."""

    def __init__(self, shape, many, says):
        self.shape = re.compile(shape)
        self.many = many
        self.says = says


class Kind:
    """A block's kind: its name, its keys in order, the first opening it,
    and the pairs of keys a block holds one of at most."""

    def __init__(self, name, keys, one_of=()):
        self.name = name
        self.keys = keys
        self.one_of = one_of
        self.opener = next(iter(keys))

    def __repr__(self):
        return f"Kind({self.name!r})"


# The kinds. A verdict block's `confirms:` lines name each finding of the
# last round record whose close the inspector read in place of a verifying
# round: any number of them, none among them, between the `original:` line
# and the `Verdict:` line, whatever the verdict reads, each naming a finding
# once. `chain_check.py#records` reads them. `verdict:` takes no `open`: a finding with no close block is
# open. A finding's `severity:` and `evidence:` and a close's `answer:` take
# any text, and the last two may be left out: no script decides on their
# values. A finding's `kind:` takes one of `FINDING_KINDS` and may be left
# out, since a record written before the line holds none; no script decides
# on which value it holds. A finding's `recurs:` names the earlier finding
# whose unit it stands in, may be left out, and may stand beside either
# reference of the pair: it closes nothing, so `chain_check.py#channel`
# does not read it, and this reader takes its shape alone.
ORIGINAL_SPEC = Spec(
    rf"(?P<commit>{COMMIT})",
    AT_MOST_ONE,
    "it names the migration config's baseline commit, as 7 to 40 hex digits",
)
ROUND_BLOCK = Kind(
    "round",
    {
        TARGET: Spec(
            rf"(?P<commit>{COMMIT})(?: against [\w./-]*\w|, fixes {COMMIT}\.\.{COMMIT})",
            ONE,
            "it names the reviewed commit as `<sha> against <base>`, or `<sha>, "
            "fixes <a>..<b>` for a verifying round",
        ),
        ORIGINAL: ORIGINAL_SPEC,
    },
)
FINDING_BLOCK = Kind(
    "finding",
    {
        SEVERITY: Spec(r".*", ONE, "a severity is words after the key"),
        KIND: Spec(
            "|".join(re.escape(value) for value in FINDING_KINDS),
            AT_MOST_ONE,
            "a kind is one of "
            + ", ".join(f"`{value}`" for value in FINDING_KINDS[:-1])
            + f" or `{FINDING_KINDS[-1]}`, written exactly so",
        ),
        LOCATION: Spec(
            rf"{PATH}{SPAN}`(?:, {PATH}{SPAN}`)*",
            ONE,
            "a location is one or more of `path`, `path:line` or "
            "`path:first-last`, each backticked, joined by `, `",
        ),
        EVIDENCE: Spec(r".*", AT_MOST_ONE, "evidence is words after the key"),
        REGRESSION: Spec(
            r"round-(?P<round>[1-9][0-9]*)(?:#(?P<finding>[1-9][0-9]*))?",
            AT_MOST_ONE,
            "a reference is `round-<N>#<n>` or `round-<N>`",
        ),
        REOPENS: Spec(
            r"round-(?P<round>[1-9][0-9]*)#(?P<finding>[1-9][0-9]*)",
            AT_MOST_ONE,
            "a reopened close is a finding's, so the reference is `round-<N>#<n>`",
        ),
        RECURS: Spec(
            r"round-(?P<round>[1-9][0-9]*)#(?P<finding>[1-9][0-9]*)",
            AT_MOST_ONE,
            "it names the earlier finding whose unit this one stands in, so the "
            "reference is `round-<N>#<n>`",
        ),
    },
    one_of=((REGRESSION, REOPENS),),
)
CLOSE_BLOCK = Kind(
    "close",
    {
        VERDICT: Spec(
            rf"rejected|fixed (?P<commit>{COMMIT})|deferred (?P<home>\S(?:.*\S)?)",
            ONE,
            "a verdict is `fixed <commit>`, `rejected` or `deferred <home>`",
        ),
        ANSWER: Spec(r".*", AT_MOST_ONE, "an answer is prose after the key"),
        LOCATION: Spec(
            rf"{PATH}{SPAN}`(?:, {PATH}{SPAN}`)*",
            AT_MOST_ONE,
            "a location is one or more of `path`, `path:line` or "
            "`path:first-last`, each backticked, joined by `, `",
        ),
    },
)
# `none` reads for a record written from an earlier release's template,
# which offered it. The template offers no `none`: a claim that matched with
# no earlier finding to name is prose.
CONFIRMATION_BLOCK = Kind(
    "confirmation",
    {
        CONFIRMS: Spec(
            r"none|round-(?P<round>[1-9][0-9]*)#(?P<finding>[1-9][0-9]*)",
            ONE,
            "it is `round-<N>#<n>`, the earlier finding it confirms",
        ),
    },
)
VERDICT_BLOCK = Kind(
    "verdict",
    {
        TARGET: Spec(
            rf"(?P<commit>{COMMIT}) against (?P<base>\S+)",
            ONE,
            "it names the audited commit as `<sha> against <base>`, each one word",
        ),
        ORIGINAL: ORIGINAL_SPEC,
        CONFIRMS: Spec(
            r"round-(?P<round>[1-9][0-9]*)#(?P<finding>[1-9][0-9]*)",
            ANY,
            "it is `round-<N>#<n>`, the finding of the last round record whose "
            "close the inspector confirmed",
        ),
        INSPECTION_VERDICT: Spec(
            rf"{CLEARED}|{WITHHELD} reason: \S.*|{UNDECIDED} question: \S.*",
            ONE,
            f"the verdict reads `{INSPECTION_VERDICT} {CLEARED}`, `{INSPECTION_VERDICT} "
            f"{WITHHELD} reason: <reason>` or `{INSPECTION_VERDICT} {UNDECIDED} "
            "question: <question>`, written exactly so",
        ),
        # The lines Owlery's daemon writes into the inspector's block: who
        # built the work, who inspected it, the inspecting model, the version
        # of the rules, and the workflow and the inspector module that
        # produced the inspection. A block written before the daemon wrote
        # them holds none.
        BUILT_BY: Spec(
            rf"{BUILDER}(?:{BUILDERS_JOIN}{BUILDER})*",
            AT_MOST_ONE,
            f"it names each session that built the work, `{THE_SESSION}` or a "
            "session's id that holds no white space and no comma, joined by `, `",
        ),
        INSPECTED_BY: Spec(
            SESSION,
            AT_MOST_ONE,
            "it is the inspecting session's id, one word that holds no comma",
        ),
        MODEL: Spec(
            r"\S(?:.*\S)?",
            AT_MOST_ONE,
            "it is the inspecting model's name, which opens and ends with a "
            "character that is no white space",
        ),
        RULES: Spec(
            r"owlery \S+",
            AT_MOST_ONE,
            "it reads `owlery <version>`, the version one word",
        ),
        WORKFLOW: Spec(
            r"\S+",
            AT_MOST_ONE,
            "it names the workflow that produced the inspection, one word",
        ),
        INSPECTOR: Spec(
            r"\S+",
            AT_MOST_ONE,
            "it names the inspector module that produced the inspection, one word",
        ),
    },
)

# A run block's `plugin:` line names the release of AgenticSeal whose gate took
# the run, which that release's gate writes where the copy that ran is not the
# gated tree's own, in the spelling of AgenticSeal 0.50.0's `lib/fields.py`.
# This check reads no more of it than its shape (issue #734).
RELEASE_NUMBER = r"(?:0|[1-9][0-9]*)"
RELEASE = rf"{RELEASE_NUMBER}\.{RELEASE_NUMBER}\.{RELEASE_NUMBER}"
# A run block's `grew:`, `on-base:` and `on-base-by-hand:` lines stand
# between `run:` and `plugin:`, each at most once, in the spelling of
# AgenticSeal 0.64.0's `lib/fields.py`, whose gate writes them: `grew:` names
# the files past the `File length` guide the run read, with each one's line
# count, and the other two the test files the run failed in, each of which
# also fails at the base: `on-base:` the files the record of the gate's own
# run at the base holds failing, `on-base-by-hand:` the files the orchestrator
# named after its own run at the base. A block that holds either records a
# run that failed in those files alone, and a block with neither records a
# run that passed. This check reads no more of them than their shape, and
# decides nothing on the files they name (issue #1687); the daemon's chain
# stops where a check's newest run holds either
# (`apps/desktop/src/daemon/chain/standing.ts#standingOf`).
GREW_ENTRY = r"`[^`\r\n]+` [1-9][0-9]*"
FILE_ENTRY = r"`[^`\r\n]+`"
FILES_SAY = (
    "it is one or more paths joined by `, `, each in backticks and spelt from "
    "the repository's top with `/`"
)
# A run block's `check:` line names the check of the work item's inspector
# module that ran, where it is not the broad gate, as Owlery's daemon writes
# it (`apps/desktop/src/daemon/record-blocks.ts#CHECK_NAME`). A block with no
# such line is a run of the broad gate, the one this check reads (issue #768).
CHECK_NAME = r"[a-z0-9]+(?:[ -][a-z0-9]+)*"
RUN_BLOCK = Kind(
    "run",
    {
        RUN: Spec(
            rf"(?P<commit>{COMMIT}) against (?P<base>{COMMIT})",
            ONE,
            "a run is `<tree> against <base commit>`, each a commit's SHA",
        ),
        GREW: Spec(
            rf"past (?P<guide>[1-9][0-9]*): {GREW_ENTRY}(?:, {GREW_ENTRY})*",
            AT_MOST_ONE,
            "it is `past <guide>: ` then one or more entries joined by `, `, "
            "each a path in backticks, a space and its line count, the guide "
            "and each count a whole number in digits",
        ),
        ON_BASE: Spec(rf"{FILE_ENTRY}(?:, {FILE_ENTRY})*", AT_MOST_ONE, FILES_SAY),
        ON_BASE_BY_HAND: Spec(
            rf"{FILE_ENTRY}(?:, {FILE_ENTRY})*", AT_MOST_ONE, FILES_SAY
        ),
        PLUGIN: Spec(
            rf"(?P<version>{RELEASE})",
            AT_MOST_ONE,
            "it is a release's version, three whole numbers in digits joined "
            "by `.`, each `0` or a run of digits that does not open with `0`, "
            "such as `1.2.3`: no `v`, no suffix",
        ),
        CHECK: Spec(
            rf"(?P<name>{CHECK_NAME})",
            AT_MOST_ONE,
            "it names the check of the inspector module that ran, lower-case "
            "letters and digits in parts joined by single spaces or single "
            "hyphens",
        ),
    },
)

# A step left for the person, as Owlery's daemon writes one into
# `decisions.md` (`apps/desktop/src/daemon/record-blocks.ts#STEP_BLOCK`).
# `lib/left_steps.py` reads it. The other blocks of that file are the
# daemon's, and a reader that is given this kind alone refuses each of them
# at its first line.
TEXT = r"\S.*"
TEXT_SAYS = (
    "it is text after the key, opening with a character that is no white space"
)
STEP_BLOCK = Kind(
    "step",
    {
        STEP: Spec(
            r"(?P<id>[1-9][0-9]{0,14})",
            ONE,
            "it is the id, a whole number from 1 with no leading zero and at "
            "most 15 digits",
        ),
        DOES: Spec(TEXT, ONE, TEXT_SAYS),
        HOW: Spec(TEXT, ONE, TEXT_SAYS),
        GROUNDS: Spec(TEXT, ONE, TEXT_SAYS),
        BY: Spec(TEXT, AT_MOST_ONE, TEXT_SAYS),
        STATE: Spec("left|taken", ONE, "a step's state is `left` or `taken`"),
    },
)

# The kinds each record holds; within one record, a first key names one kind.
ROUND_RECORD = (ROUND_BLOCK, FINDING_BLOCK, CLOSE_BLOCK, CONFIRMATION_BLOCK)
INSPECTION = (VERDICT_BLOCK,)
GATE = (RUN_BLOCK,)
STEPS = (STEP_BLOCK,)

# What each refusal and notice says.
UNCLOSED = (
    "a fence opened here never closes, so every line after it is hidden from the reader"
)
# Every reader of a record refuses a comment line in this sentence.
COMMENT_LINE = (
    "the line begins with `<!--`, and a record carries no HTML comment: the "
    "check reads one as text, so delete the comment"
)
UNSURE = (
    "the walk cannot place this fence line: a line above it opens an HTML "
    "block, or a fence stands in a list item, a block quote or an indent, so "
    "it opens no `aicd` block; write each fence at the start of its line"
)
EMPTY = "an empty `aicd` block: its first line opens with {openers}"
NO_KIND = (
    "`{line}` opens no `aicd` block this record holds: a block's first line "
    "opens with {openers}"
)
BLANK = (
    "a blank line inside an `aicd` block: its lines are fields, one after "
    "another, and the block is not read past it"
)
NOT_A_FIELD = (
    "`{line}` is no field of a {kind} block, which takes {keys}, each "
    "written `<key>: <value>`"
)
TWICE = "a second `{key}` line: a {kind} block holds one"
SAME = "a second `{key}` line naming `{value}`: a {kind} block names each once"
PLACE = "`{line}` stands after `{other}`: a {kind} block holds {order}, in that order"
ONE_OF = "`{key}` beside `{other}`: a {kind} block holds one of the two"
SHAPE = "`{line}` does not read whole as `{key} <value>`: {says}"
MISSING = "the {kind} block holds no `{key}` line, and it holds one"
NEAR = (
    "not read: `{line}` opens a fence like an `aicd` block and is not one, so "
    "its lines are no fields; an `aicd` block opens with three backticks and "
    "`aicd` or `iadd` alone on the line"
)

# A block's `fields` map each key it holds to its `Field`, and a key the kind
# holds any number of to the list of its `Field`s, in line order.
Field = collections.namedtuple("Field", "value line match")
Block = collections.namedtuple("Block", "kind line end fields")
Read = collections.namedtuple("Read", "blocks refusals notices")


def _listed(words, last="and"):
    quoted = [f"`{w}`" for w in words]
    if len(quoted) < 2:
        return "".join(quoted)
    return f"{', '.join(quoted[:-1])} {last} {quoted[-1]}"


def _key_of(line, keys):
    """The key of KEYS that LINE is written with, or None."""
    return next((k for k in keys if line == k or line.startswith(k + " ")), None)


def _block(lines, first, last, kinds):
    """`(Block, None)` for the block whose opener is FIRST and closer LAST,
    or `(None, (line, why))` at its first refusal."""
    openers = _listed([kind.opener for kind in kinds], "or")
    if last == first + 1:
        return None, (first + 1, EMPTY.format(openers=openers))
    head = lines[first + 1]
    kind = next((k for k in kinds if _key_of(head, [k.opener])), None)
    if kind is None:
        return None, (first + 2, NO_KIND.format(line=head, openers=openers))
    got = {}
    order = list(kind.keys)
    for index in range(first + 1, last):
        line, number = lines[index], index + 1
        if not line.strip():
            return None, (number, BLANK)
        key = _key_of(line, kind.keys)
        if key is None:
            keys = _listed(kind.keys)
            return None, (
                number,
                NOT_A_FIELD.format(line=line, kind=kind.name, keys=keys),
            )
        spec = kind.keys[key]
        if key in got and spec.many != ANY:
            return None, (number, TWICE.format(key=key, kind=kind.name))
        for pair in kind.one_of:
            other = next((k for k in pair if k != key and k in got), None)
            if key in pair and other:
                said = ONE_OF.format(key=key, other=other, kind=kind.name)
                return None, (number, said)
        # A key a block holds any number of stands in its place in the kind's
        # order, so a line of it read after a later key, or a key read after
        # a line of a later one, is refused.
        later = next(
            (
                k
                for k in got
                if order.index(k) > order.index(key)
                and ANY in (spec.many, kind.keys[k].many)
            ),
            None,
        )
        if later:
            said = PLACE.format(
                line=line, other=later, kind=kind.name, order=_listed(order)
            )
            return None, (number, said)
        value = line[len(key) + 1 :]
        match = spec.shape.fullmatch(value)
        if match is None:
            said = SHAPE.format(line=line, key=key, says=spec.says)
            return None, (number, said)
        if spec.many != ANY:
            got[key] = Field(value, number, match)
            continue
        if any(field.value == value for field in got.get(key, ())):
            said = SAME.format(key=key, value=value, kind=kind.name)
            return None, (number, said)
        got.setdefault(key, []).append(Field(value, number, match))
    for key, spec in kind.keys.items():
        if spec.many == ONE and key not in got:
            return None, (first + 1, MISSING.format(kind=kind.name, key=key))
    return Block(kind, first + 1, last + 1, got), None


def read(text, kinds):
    """`Read(blocks, refusals, notices)` of TEXT, a record holding KINDS:
    every block whose lines all parse, in order, and each refusal and notice
    as `(line, why)`, in line order."""
    lines = blocks.gfm_lines(text or "")
    walked = blocks.walk(lines)
    found, refusals, notices = [], [], []
    inside = set()
    for first in sorted(walked.opens):
        last = first + 1
        while last + 1 < len(lines) and (
            walked.kinds[last + 1] == blocks.FENCED and last + 1 not in walked.opens
        ):
            last += 1
        inside.update(range(first, last + 1))
        if lines[first] in OPENERS:
            block, refused = _block(lines, first, last, kinds)
            if block is None:
                refusals.append(refused)
            else:
                found.append(block)
            continue
        words = walked.opens[first].split()
        if words and words[0].casefold() in INFOS:
            notices.append((first + 1, NEAR.format(line=lines[first])))
    refusals.extend((index + 1, UNCLOSED) for index in walked.unclosed)
    for index, line in enumerate(lines):
        if index in inside or index in walked.unclosed:
            continue
        if line.lstrip().startswith(COMMENT_OPENER):
            refusals.append((index + 1, COMMENT_LINE))
        elif walked.uncertain[index]:
            rest = line[len(blocks.CONTAINER.match(line).group(0)) :]
            if FENCE_RUN.match(rest):
                refusals.append((index + 1, UNSURE))
    return Read(found, sorted(refusals), notices)


def assemble(pairs, kinds):
    """The text of the block holding PAIRS, `(key, value)` each in order, as
    a record holding KINDS reads it. Raises ValueError with the first
    refusal's sentence where the reader would refuse it."""
    body = [f"{key} {value}" if value else key for key, value in pairs]
    text = "\n".join([OPENER, *body, FENCE]) + "\n"
    refused = read(text, kinds).refusals
    if refused:
        raise ValueError(refused[0][1])
    return text


def lines(block, key):
    """The `Field`s of BLOCK's KEY in line order: one for a key held once,
    each for a key held any number of, none for a key the block holds none
    of."""
    got = block.fields.get(key)
    if got is None:
        return []
    return got if isinstance(got, list) else [got]


def verdict_word(block):
    """`cleared`, `withheld` or `undecided` for a verdict block, the first
    word of its `Verdict:` value; None for a block of another kind."""
    said = block.fields.get(INSPECTION_VERDICT)
    return said.value.split(" ", 1)[0] if said else None


def builders(block):
    """The names of a verdict block's `built-by:` line, in its order; an
    empty list for a block that holds no such line."""
    said = block.fields.get(BUILT_BY)
    return said.value.split(BUILDERS_JOIN) if said else []
