#!/usr/bin/env python3
"""chain-check — at the pull request, the records the declared parties owe
are in the tree and agree with HEAD.

Run by CI on every pull request (`.github/workflows/owlery-inspection.yml`).
It judges the `agentory/threads/<id>/routing.md` naming the pull request's branch and
every one its own commits add or change. One that reached the branch inside
another pull request's squash was judged at that pull request and is named,
not judged (`carried_by`). The arms are eleven:

  trailer       on every pull request, a declaration or none: each
                `AICD-Routing` trailer of the pull request's own commits,
                `IADD-Routing` trailer of one written under the method's
                earlier name, and `Seal-Routing` trailer of one written before
                the rename to IADD, names a work item a judged declaration names, or reads
                `no work item`, which is printed (`routing_trailers`); a
                commit with no such trailer is not judged
  declaration   the file parses as a routing declaration; one the pull
                request removed is accepted where its work item's directory
                stood where the branch and its base went apart
                (`forked_from`) and is gone whole, which reads as a settle
                (`retired`), and none is judged where the tree the check
                reads has no top-level entry at the root's name, that
                commit's where the tree has no root (`root_name`), which the
                pull request moving the root to local mode leaves; that tree
                is HEAD, and the working tree under `--worktree`
  frame         `Planning | framer`: `frame/design.md` and `frame/plan.md`
                are committed, `frame/design.md` ends with the framer's mark,
                and every `Reframed` line under it names the framer
  rule changes  the `## Rule changes` section parses with
                `rule_changes.parse`, the one reader `settle` groups by, in
                the `frame/design.md` of each judged work item under either
                `Planning` answer, and, on a pull request that declares at
                least one work item, in every work item `frame/design.md` its
                own commits add or change (`edited_work_items`); a design with
                no such section, and a work item with no design, pass, and a
                heading near `## Rule changes` outside the section is another
                section; operations in a code fence are read as with none, and
                a section that holds no operation, such as the table the
                AgenticSeal plugin writes, is named as not read and not refused
                for holding none; in a section that parses, each `check:` line
                inside an `add` or `change` `to` is read by `.github/scripts/rules.py`,
                the reader `rules.py --check` uses, and a line it refuses is
                refused at its line in the design (`check_lines_in`); a `from`
                is read for no check line; and against each operation, the
                string constants of the tracked tests under `tests/` and the
                rule documents are read from the working tree, to name its
                test pins and copies (`pins_and_copies_in`)
  records       `Review | through the review chain`: `trail/rounds/` holds at least
                one `round-N.md`; each reads whole through
                `lib/fields.py`, its blocks placed by its `## Findings`
                section and finding headings (`round_read`), and every
                finding has a close block; a `fixed` commit is on the branch
                and touches a path its finding's or its close's `location:`
                line names, or, where it is not on the branch, the record
                the base already holds closes the finding by it at the same
                places, as where an earlier part of the work item merged by
                a squash (`lib/merged_rounds.py`); every `fixed` or
                `rejected` finding is named by the next record's `confirms:`,
                `reopens:` or `regression:` lines, and no `rejected` one
                stands in the last record; a `fixed` one stands there where
                its own `location:` names a place in the work item's own records
                (`located_in_records`) and its commit touched them alone
                (`records_only`), a close the base holds being such a fix by
                its places alone, or where the commits of one parent after
                the last record's `target:` are small by count by
                `lib/small_change.py`, the `Small change` key's reader, and
                no merge after it owes the verifying round, and the newest
                verdict block of `inspection.md` names it on a `confirms:`
                line, the inspector being its reader; until that line
                stands the finding is named in the words of
                `CONFIRMATION_OWED`, and a `confirms:` line naming no
                `fixed` finding of the last record is refused at its line;
                a merge after the target whose resolution changed a path
                outside the work item's own directory, or cannot be read
                (`lib/merge_resolution.py`), owes the verifying round
                whatever the count, and then no `fixed` finding stands on a
                `confirms:` line; the last record's `target:` commit is
                HEAD, or every commit after it touches only the work item's
                own directory, or the commits of one parent after it are
                small by count and no such merge follows them; where HEAD
                does not hold that commit and the base holds the record with
                it, the commits after it are the branch's own that the base
                does not hold (`records`)
  original      where git carries `agentory/parity.json` at HEAD and the pull
                request changes a path outside the document roots
                `lib/gate.py#touches_code` reads: the config's `Baseline
                commit` key names a SHA (`lib/config.py#baseline_commit`),
                and one `original:` line naming it stands in the round block
                of every round record under `Review | through the review
                chain`, and in
                the newest verdict block of `inspection.md` under `Review |
                straight to the PR` (`originals_of`, `inspection_original`)
  broad gate    the last run block of `trail/gate.md` with no `check:`
                line, the broad gate's newest run, read through
                `lib/fields.py`, is HEAD, or no commit of the
                branch's own after it touches a path of the broad gate's
                input and its tree differs from HEAD's at no such path and
                not at the records root's `config.json`, so a merge of the
                base after it that brings such a path owes a run at the
                merge (`since_run`); the input is the paths git selects by
                the pathspecs `Check inputs` of that `config.json` names for
                `Broad gate` (`lib/config.py#gate_input`), less the closing
                records, `decisions.md` among them where only left steps
                changed in it after the run (`lib/left_steps.py`), and every
                path outside the work item's own directory where it names
                none, where its value does not read or where git refuses
                a pathspec of it, which is printed (`gate_input_read`); a record with no run block of the
                broad gate, or with a line the reader refuses, fails; a
                block whose `check:` line names another check of the
                inspector module is the daemon's to judge, and this arm
                reads none; where `Test runner` of that `config.json` names
                a check at the commit `--baseline` names, never at HEAD,
                this arm opens no `trail/gate.md` and prints one notice
                that names the key and the check, and a value that does not
                read names none and is printed
                (`lib/config.py#test_runner`, `runner_at`)
  inspection    the last verdict block of `inspection.md`, the newest run of
                the inspector, read run by run (`lib/inspection_runs.py`),
                names a commit HEAD descends from after which no path the pull request
                still changes moved at HEAD outside the closing records
                (`trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md`
                and each `pr.<lang>.md` directly in the work item's directory,
                and `decisions.md` where its changes after that commit add the
                inspector's own steps with a verdict or mark steps taken and
                do nothing else, `lib/left_steps.py`)
                where a commit of the branch's own or a merge's resolution
                changed it, or moved on the base outside the work item's
                own directory, at no path outside the closing records that
                the base never moved did HEAD take the pull request's
                change back, or took one it made at the cleared commit back
                to the base's content, no merge after it is one whose
                resolution cannot be read (`lib/merge_resolution.py`), and at
                no path did HEAD take back work the base gained after it
                (`lib/base_gained.py`), so a merge of the base whose
                resolution git made keeps it where it brings no such work
                (`since_cleared`),
                its `Verdict:` reads `cleared`, and its `inspected-by:`
                session is none of its `built-by:` sessions; an inspection
                with no
                verdict block, or with a line the reader refuses, a newer
                section that holds no verdict that reads among them, fails;
                and where `Accepted inspectors` of the records root's
                `config.json` stands at the commit `--baseline` names, never
                at HEAD, the module the block's `inspector:` line names is
                on that list, a block with no such line naming none, and a
                list that does not read fails every judged block
                (`lib/config.py#accepted_inspectors`, `module_judged`), the
                list read only where a newest verdict block is judged
  first part    where git carries `pr.md` in the work item's directory and the
                newest verdict block of `inspection.md` reads and holds no
                `rules:` line, which Owlery's daemon writes into every one of
                its own, so that a run under the AgenticSeal plugin wrote the
                file: each line of `pr.md` is one its form takes
                (`lib/first_part.py`), `frame/plan.md`, where git carries one,
                holds a row under `## Judgments of the run` whose `Judgment`
                cell opens with `Which prefix the pull request's title takes`,
                and the open rows of `gaps.md`, but one the broad gate's run
                answers, are read against its issues: beside a `Closes` line
                each such row, and what of that memo does not read, is a notice
                at that line, and beside a `Part of` line one notice says that
                no such row stands, or what does not read where none is found;
                none of them refuses anything (`first_part`)
  body          where the event payload holds `pull_request.body` with one
                inspection section, the lines between one
                `<!-- owlery:inspection -->` line and one
                `<!-- /owlery:inspection -->` line after it, which
                Owlery's daemon writes: those lines read whole through
                `lib/fields.py` as an inspection's, and hold one verdict block
                whose keys and values are those of the newest verdict block
                of a judged work item's `inspection.md` at HEAD; each refusal
                stands on the work item's directory naming the body's line,
                and this arm reads no other line of the body; a payload with
                no body and `--worktree` name the body as not read, and a
                body with no marker line, one with more than one opening or
                closing marker, and one whose closing marker does not follow
                the opening one name its inspection section as not read
                (`body`)
  shots         where the event payload holds `pull_request.body`, an empty
                one among them: each file git carries at HEAD under a judged
                work item's `screenshots/` is held by a link on any line of
                the body, `![<alt>](../blob/<commit>/<path>?raw=true)`, whose
                percent-decoded path is the file's and whose commit's object
                for the path is HEAD's; each file no link holds is refused on
                its work item's directory, and where those refusals are the
                only ones a ready pull request fails under a title of its own
                (`lib/shots.py#count`, `SHOTS_TITLE`)

A ready pull request fails on any of them. A draft, or a run that observed no
pull request, prints the same lines and exits 0.
`docs/checks/the-pull-request-check.md` *What the check reads at the pull request* states the rules these arms hold,
and `docs/forms/the-round-record.md` *The round record* and
`docs/forms/the-inspection.md` *The inspection* the records they read.

In a round record, `inspection.md` and `trail/gate.md` a field stands in an
`aicd` block, every line of which parses or is refused at its line, and a
line outside every block is prose to every arm. A fence like the block's and
not it, and a file under `trail/rounds/` that is no `round-N.md`, are not
read; the check names each (`blocks_of`, `unread`) and decides nothing on
it. What such a fence meant is the judgment of the agent that reads the
record. The same holds for each line `rule_changes.parse` names in a design
the rule-changes arm reads, a heading near `## Rule changes` among them
(`rule_changes_read`), for each line of an `add` or `change` `to` that
`rules.py` names as opening like a check line and not being one
(`check_lines_in`), and for what the pin and copy reading could not read:
a listing git could not make, a test file under `tests/` it could not
open, decode or parse, a rule document it could not open or decode, and
the section a `remove` with no `from` takes out where the working tree
lacks its document or its heading. A design's operation that takes a
test's string constant of four words or more out of the policy root, and
an `add` or `change` `to` that shares a run of 15 words with another rule
document as the design's `add`, `change` and `remove` operations all leave
it, read as
`tests/text/test_no_passage_is_pasted_into_a_second_file.py` reads one, are
named as notices at their lines in the design and refuse nothing
(`pins_and_copies_in`): whether a named pin or copy is a finding is the
proofer's judgment at review.

A refusal of a line inside a block of a round record, `inspection.md` or
`trail/gate.md`, of an operation of `## Rule changes`, and of a line of
`pr.md` ends with the release of Owlery this check is and the releases the
work item's records name as their writer (`with_releases`, `lib/writer.py`), so that a line a newer
release writes does not read as a mistake in the record. A refusal of where a
block stands, such as one inside a comment (`lib/record_lines.py`), and
one of a state, such as an inspection that lapsed, ends with no such sentence.

Usage:
  chain_check.py --baseline <ref> [--root DIR] [--worktree] [--inspecting] [--post]

`--worktree` reads the records from the working tree instead of HEAD, for a
check before the commit; CI never passes it. `--inspecting` is the broad
gate's own run, before it writes `trail/gate.md` and the inspector
`inspection.md`: those two arms, the inspection's `original:` line and the
records arm's two refusals the inspector answers (`CONFIRMATION_OWED` and a
`confirms:` line naming no `fixed` finding) print and do not fail. `--post`
sends the check's outcome to GitHub as the commit status `inspection` on
the payload's `pull_request.head.sha`, with the token of `GITHUB_TOKEN`
(`post`), and writes the outcome's summary to the run's step summary
(`write_summary`). `outcome` is the one reading of that outcome: its
conclusion and title, and the exit code below. A request GitHub refuses is a
notice and changes no exit code; nothing is sent under `--worktree` or
`--inspecting`, or without `GITHUB_TOKEN`.

Exit: 0 nothing to refuse · 1 a refusal, each named `path:line  why` (a
GitHub annotation in CI) · 2 the check could not run, a reader that will not
load among the causes. A line or a file the check did not read is printed
`path:line  not read: <why>`, a notice annotation in CI and never an error,
and changes no exit code.
"""

import argparse
import collections
import fnmatch
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request

if __name__ == "__main__":
    # Before the readers load below: a refusal printed at import must not
    # meet a console's code page.
    for _name, _errors in (
        ("stdin", "replace"),
        ("stdout", "replace"),
        ("stderr", "backslashreplace"),
    ):
        _stream = getattr(sys, _name, None)
        if hasattr(_stream, "reconfigure"):
            _stream.reconfigure(encoding="utf-8", errors=_errors)
    # A direct run writes no bytecode beside its sources, which stand in a
    # person's worktree. Python writes it where `PYTHONPYCACHEPREFIX` names a
    # folder for it, as the suite's cases do.
    if sys.pycache_prefix is None:
        sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(HERE, "..", "..", "..", "lib")
# The modules this check reads, each as `lib/sibling.py#load` names it.
# `lib/lines.py` is the reader of a record's lines, and
# `skills/settle/scripts/rule_changes.py` the one reader of a design's
# `## Rule changes`.
READER = "lib/lines.py"
ROUTING = "lib/routing.py"
FIELDS_READER = "lib/fields.py"
RECORD_LINES_READER = "lib/record_lines.py"
RULE_CHANGES_READER = "skills/settle/scripts/rule_changes.py"
# `.github/scripts/rules.py`, the one reader of a `check:` line, which
# `rules.py --check` runs over the rule files. The workflow clones this
# folder whole, so it stands here there too.
CHECK_LINES_READER = ".github/scripts/rules.py"
# `lib/small_change.py`, the one reader of the `Small change` key and of the
# count of the commits after the last round record, which the records arm
# judges a last fix pass by.
SMALL_CHANGE_READER = "lib/small_change.py"

# A thread's files, relative to its directory: `lib/optin.py`'s `GATE`,
# `INSPECTION`, `DESIGN` and `PLAN`, spelt here because this module loads
# `routing` only inside the functions that are handed it.
BROAD_GATE_FILE = "trail/gate.md"
INSPECTION_FILE = "inspection.md"
SPEC_FILE = "frame/design.md"
PLAN_FILE = "frame/plan.md"
REFUSALS_FILE = "trail/refusals.md"
PR_BODY_FILE = "pr.md"
MEMO_FILE = "gaps.md"
# The `pr.<lang>.md` beside it, directly in the work item's directory, matched
# as `fnmatch.fnmatchcase` matches a name that holds no `/`.
PR_BODY_PATTERN = "pr.*.md"
# The closing records: the daemon's gate writes the first on a passed run,
# and the inspector's stage the second, with the rows of the calls the
# inspector's role was refused in the third. A run under the AgenticSeal
# plugin writes `pr.md` and each `pr.<lang>.md` after the verdict, and no party
# clears them: this check reads the form of such a `pr.md` (`first_part`) and
# opens no `pr.<lang>.md`, and Owlery copies neither into a body. They, and
# the two changes of `decisions.md` `lib/left_steps.py` names, are all that may
# follow the commit the inspection names, since the inspector audited
# everything else on the branch.
CLOSING_RECORDS = (BROAD_GATE_FILE, INSPECTION_FILE, REFUSALS_FILE, PR_BODY_FILE)
# A round record's fields stand in `aicd` blocks, and `lib/fields.py`
# is the one spelling of their grammar. What this file holds is where
# a block stands, which turns on headings that module does not read: the one
# `## Findings` section, and a finding's `### <n>. <symptom>` heading in it,
# whose number names the finding across rounds.
FINDINGS_HEADING = "## Findings"
FINDING_LEVEL = 3
FINDING_HEADING = re.compile(r"### (?P<number>[1-9][0-9]*)\. .+")
ROUND_TEMPLATE = "templates/records/sdd-round.md"
# One finding as `round_read` reads it: the line of its close's `verdict:`,
# or of its heading where it has no close, its heading and the heading's
# number, the verdict, the paths of its finding's and its close's
# `location:`, its `regression:` reference and its `reopens:` reference,
# each with that line's number, where it has one, the line of its heading,
# and the paths of its finding's `location:` alone. `paths` is where the
# defect shows and where the fix went, which the pull-request check reads;
# `located` is where the defect shows, which a count of findings by place
# reads (`.github/scripts/finding_counts.py`).
Finding = collections.namedtuple(
    "Finding",
    "line heading number verdict paths regression regression_line reopens "
    "reopens_line heading_line located",
)
# One record as `channel` reads it: its path and number, its findings, the
# numbers of every `### <n>. ` heading it holds, its `confirms:` references,
# and the commit its round block's `target:` names.
Round = collections.namedtuple("Round", "path number findings held confirms target")
# One record as `round_read` reads it: its findings, its errors, its round
# block, the numbers of its finding headings, its `confirms:` references,
# its `## Findings` section and each finding's span in it, the blocks
# outside every finding, and the blocks of each finding's span by index.
Parsed = collections.namedtuple(
    "Parsed", "findings errors round held confirms section spans outside inside"
)
# The verdict words the check decides on: a finding with no close block is
# `open`, which fails a ready pull request; `fixed` and `rejected` owe the
# next round a reference, `deferred` owes nothing. What follows each is the
# close block's `verdict:` shape's.
OPEN = "open"
FIXED = "fixed"
REJECTED = "rejected"
DEFERRED = "deferred"
DASH = chr(0x2014)
ISSUE_RE = re.compile(r"#(\d+)")

MARK_RE = re.compile(r"^Framed\s+(.+?)\s+by\s+(.+?),\s+before the build\.$")
# Of the mark and each `Reframed` line the frame arm compares who alone with
# `Planning`, and reads neither the date nor the round.
REFRAME_RE = re.compile(r"^Reframed\s+(.+?)\s+by\s+(.+?),\s+after round\s+(.+?)\.$")

VERIFYING_ROUND = "a verifying round is owed"
CONFIRMATION_OWED = "the inspector's confirmation is owed"
INSPECTING = "--inspecting"
INSPECTING_SAYS = (
    f"{INSPECTING}: `{BROAD_GATE_FILE}` is the file this run writes and "
    f"`{INSPECTION_FILE}` the one the inspector writes after it, so their arms "
    "print and do not fail"
)
UNSEEN_SAYS = (
    "the pull request's state is unknown, and it is not judged as a ready "
    "pull request; CI judges it from GitHub's payload"
)
GH_DRAFT = ["gh", "pr", "view", "--json", "isDraft"]
GH_TIMEOUT = 30
NO_PAYLOAD = "no pull-request event payload"
REGULAR = ("100644", "100755")
# A squash merge on GitHub: the server commits it, and the subject ends with
# the number of the pull request it carried (`carried_by`).
SQUASH_COMMITTER = "noreply@github.com"
SQUASH_SUBJECT = re.compile(r"\(#\d+\)$")
CARRIED_SAYS = (
    "judged at its own pull request: {sha} `{subject}` squashed it onto this branch"
)


def section_end(reader, lines, start):
    """The index of the line that ends the section opened at `start`: the
    first heading of its level or shallower, else `len(lines)`."""
    level = reader.heading_level(lines[start]) or 1
    for i in range(start + 1, len(lines)):
        found = reader.heading_level(lines[i])
        if found is not None and found <= level:
            return i
    return len(lines)


# `lib/sibling.py` loads every other module this check reads. Where it is
# absent, the refusal is its own sentence about itself, spelt here because
# the file that holds the sentence is the one missing.
sys.path.insert(0, LIB)
try:
    import sibling
except ImportError:
    sys.stderr.write(
        "cannot read "
        + os.path.normpath(os.path.join(LIB, "sibling.py"))
        + ", which this command loads. It ships in the plugin beside this "
        "script; a copy of one script taken on its own is not a plugin. "
        "Nothing was read.\n"
    )
    raise SystemExit(2) from None

# Loaded once, here, and read by `main` and by every importer through this
# name. An absent file is `lib/sibling.py#load`'s sentence and exit 2. As a
# command, a reader that raises while it loads ends the run at exit 2
# naming the error; imported, the error is raised and the importer decides
# what a check that cannot read a record means to it.
try:
    SHARED_READER = sibling.load(READER)
    # `lib/blocks.py`, the one split of a text into GFM lines.
    BLOCKS = sibling.load("lib/blocks.py")
    # `lib/fields.py`, the one reader of a record's `aicd` blocks.
    FIELDS = sibling.load(FIELDS_READER)
    # `lib/record_lines.py`, which says where a record's blocks stand and
    # which of its lines hold its headings.
    RECORD_LINES = sibling.load(RECORD_LINES_READER)
    # `lib/inspection_runs.py`, which reads an inspection run by run.
    INSPECTION_RUNS = sibling.load("lib/inspection_runs.py")
    # `lib/gitcmd.py`, which builds every git command `git` runs and spells
    # a path as git does.
    GITCMD = sibling.load("lib/gitcmd.py")
    # `lib/optin.py`, which finds the repository and its `agentory/` root.
    OPTIN = sibling.load("lib/optin.py")
    # `lib/console.py`, whose `annotate` prints a line about a file.
    CONSOLE = sibling.load("lib/console.py")
    # `lib/shots.py`, the count of the screenshots' links in the body.
    SHOTS = sibling.load("lib/shots.py")
    # `lib/merge_resolution.py`, the reading of what a merge's resolution
    # changed.
    MERGE_RESOLUTION = sibling.load("lib/merge_resolution.py")
    # `lib/shared_state.py`, the reading of what two names last shared.
    SHARED_STATE = sibling.load("lib/shared_state.py")
    # `lib/base_gained.py`, the reading of a lapse at work the base gained.
    BASE_GAINED = sibling.load("lib/base_gained.py")
    # `lib/left_steps.py`, which changes of `decisions.md` count as closing.
    LEFT_STEPS = sibling.load("lib/left_steps.py")
    # `lib/merged_rounds.py`, the reading of the round records an earlier part
    # of a work item left on the base.
    MERGED_ROUNDS = sibling.load("lib/merged_rounds.py")
    # `lib/writer.py`, the releases a refusal of an unknown line names.
    WRITER = sibling.load("lib/writer.py")
    # `lib/first_part.py`, the reading of a `pr.md` the AgenticSeal plugin
    # wrote and of the records beside it.
    FIRST_PART = sibling.load("lib/first_part.py")
except (OSError, SyntaxError, ImportError) as _exc:
    if __name__ != "__main__":
        raise
    print(f"chain-check: the shared reader would not load ({_exc})", file=sys.stderr)
    raise SystemExit(2) from None

# What the check prints of a file it did not read. `main` prints it as a
# notice, `path:line  not read: <why>` and a notice annotation in CI, and it
# changes no exit code; a fence like an `aicd` block and not one is named in
# `lib/fields.py`'s words (`blocks_of`).
UNREAD_FILE = (
    "not read: `{name}` is no `round-N.md`, so the check read nothing of it "
    "and judged the work item on the records it did read"
)
# What the records arm refuses of where a round record's blocks stand. A
# refusal in a finding is led by its heading.
NO_ROUND_BLOCK = (
    "no round block: a round record's fields stand in `aicd` "
    "blocks (a record written before the rename to AICD holds `iadd` ones, "
    "which are read too), its `target:` line in the round block outside every finding, as "
    f"`{ROUND_TEMPLATE}` shows; a record written before then is rewritten "
    "into blocks with its verdicts unchanged"
)
SECOND_ROUND = "a second round block: a round record holds one, outside every finding"
NO_FINDINGS = (
    f"no `{FINDINGS_HEADING}` section: a round record holds one, with a "
    "`### <n>. <symptom>` section in it for each finding"
)
TWO_FINDINGS = f"a second `{FINDINGS_HEADING}` section; a round record holds one"
NO_NUMBER = (
    "no number: a finding's heading reads `### <n>. <symptom>`, and a later "
    "round names it by that `n`"
)
SECOND_NUMBER = (
    "a second finding numbered {number}: a later round's `round-<N>#{number}` "
    "would name both"
)
NO_FINDING_BLOCK = (
    "no finding block: under its heading a finding holds one `aicd` block "
    f"opening with `severity:`, as `{ROUND_TEMPLATE}` shows"
)
SKIPPED = (
    "no finding {number} is read, since its heading stands between two lines "
    "of tildes or of four or more backticks that read as a quotation, and the "
    "record numbers a finding above {number} outside one: end each fence above "
    "the heading with as many marks as it opens with, or, for an example or a "
    "finding of another round, quote it behind `>`"
)
SECOND_BLOCK = "a second {kind} block: a finding holds one"
INSIDE = "a {kind} block inside a finding: it stands outside every finding"
OUTSIDE = (
    "a {kind} block outside every finding: it stands in its finding's "
    f"`### <n>. <symptom>` section of `{FINDINGS_HEADING}`"
)
OPEN_SAYS = (
    "no close block, so the finding is open: the fix pass appends one after "
    "its paste-ready fix, opening with `verdict:` and reading "
    "`fixed <commit>`, `rejected` or `deferred <home>`"
)


# What `git` answered in this run, by its root and its arguments. A run of
# the check is one process, so each run starts with none.
ANSWERS = {}


def git(root, *args):
    """`git -C root <args>`'s stdout, or None where git exited non-zero.

    A call whose root and arguments `git` already answered in this run is
    given that answer, and starts no process. The check writes nothing git
    reads, so the answer given again is the one git would give."""
    key = (root, args)
    if key not in ANSWERS:
        r = subprocess.run(
            GITCMD.argv("-C", root, *args),
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=60,
        )
        ANSWERS[key] = r.stdout if r.returncode == 0 else None
    return ANSWERS[key]


# Set once by `main`: read the records from the working tree, not HEAD.
WORKTREE = False


NO_BLOB = re.compile(r"^0+$")


def changed(root, base):
    """`(paths, moved)` this pull request adds, changes or deletes, or None.

    Every path that differs between HEAD and the state it last shared with
    BASE (`forked_from`), read with `--no-renames`: the check reads
    declarations, not file identity, so a deleted declaration is never
    paired away with a similar added one. A path at which the commits the
    two share conflict is among them, whether or not it differs, since git's
    merge of them says nothing of what they shared there. `moved` is both names of
    every exact move — a deleted file whose bytes an added file of the same
    name carries — which is what moving the records root does to every
    declaration at once. Under `WORKTREE` the diff is against the working
    tree and untracked files count as added."""
    fork, conflicts = forked_from(root, base)
    if fork is None:
        return None
    if WORKTREE:
        out = git(root, "diff", "--raw", "-z", "--no-renames", "--no-abbrev", fork)
        untracked = git(root, "ls-files", "--others", "--exclude-standard", "-z")
        if out is None or untracked is None:
            return None
        out += "".join(f":0 0 0 0 A\0{p}\0" for p in untracked.split("\0") if p)
    else:
        out = git(
            root, "diff", "--raw", "-z", "--no-renames", "--no-abbrev", fork, "HEAD"
        )
    if out is None:
        return None
    fields = out.split("\0")
    paths, deleted, added = [], {}, []
    for i in range(0, len(fields) - 1, 2):
        meta = fields[i].split()
        if len(meta) < 5:
            continue
        path = fields[i + 1]
        paths.append(path)
        if meta[4] == "D":
            deleted.setdefault(os.path.basename(path), {})[meta[2]] = path
        elif meta[4] == "A":
            added.append((path, meta[3]))
    moved = set()
    for path, blob in added:
        same_name = deleted.get(os.path.basename(path))
        if not same_name:
            continue
        if NO_BLOB.match(blob):
            hashed = git(root, "hash-object", "--", path)
            blob = hashed.strip() if hashed else blob
        if blob in same_name:
            moved.update((path, same_name[blob]))
    paths.extend(path for path in conflicts if path not in paths)
    return paths, moved


def changed_routing(paths, moved, work_items):
    """The routing declarations among `paths` that were not only moved."""
    return sorted(
        p
        for p in paths
        if p.startswith(f"{work_items}/")
        and os.path.basename(p) == "routing.md"
        and p not in moved
    )


def carried_by(root, base, rel):
    """`(commit, subject)` of the squash that carried `rel` onto this branch
    for another pull request, or None where this pull request's own commits
    changed it.

    A declaration is judged at the pull request that carries it. Where every
    commit after `base` touching `rel` is a squash merge GitHub committed —
    committer `noreply@github.com`, subject ending `(#N)` — the declaration
    reached this branch inside that pull request, which judged it; the newest
    such commit is returned. Any other commit, an uncommitted change under
    `WORKTREE`, no commit at all, or git failing leaves it this pull
    request's."""
    if WORKTREE:
        dirty = git(root, "status", "--porcelain", "--", rel)
        if dirty is None or dirty.strip():
            return None
    out = git(
        root,
        "log",
        "--no-merges",
        "-z",
        "--format=%H%x1f%ce%x1f%s",
        f"{base}..HEAD",
        "--",
        rel,
    )
    commits = [e.split("\x1f") for e in (out or "").split("\0") if e.strip()]
    if not commits:
        return None
    for entry in commits:
        if (
            len(entry) != 3
            or entry[1].strip().lower() != SQUASH_COMMITTER
            or not SQUASH_SUBJECT.search(entry[2].strip())
        ):
            return None
    return commits[0][0].strip(), commits[0][2].strip()


def tracked_files(root, where):
    """The regular files git carries directly in `where` at HEAD, by name."""
    out = git(root, "ls-tree", "-z", "HEAD", "--", f"{where}/")
    if out is None:
        return []
    names = []
    for entry in out.split("\0"):
        if not entry:
            continue
        meta, _, path = entry.partition("\t")
        parts = meta.split()
        if len(parts) >= 3 and parts[0] in REGULAR:
            names.append(os.path.basename(path))
    return names


def worktree_files(root, where):
    """The regular files directly in `where` on disk, symbolic links excluded."""
    base = os.path.join(root, *where.split("/"))
    try:
        names = os.listdir(base)
    except OSError:
        return []
    return [
        n
        for n in names
        if os.path.isfile(os.path.join(base, n))
        and not os.path.islink(os.path.join(base, n))
    ]


def read_record(root, rel):
    """The file as git carries it at HEAD, or on disk under `WORKTREE`; None
    where there is none."""
    if WORKTREE:
        try:
            with open(
                os.path.join(root, *rel.split("/")), encoding="utf-8", errors="replace"
            ) as f:
                return f.read()
        except OSError:
            return None
    return git(root, "show", f"HEAD:{rel}")


def rounds_listed(routing, root, item):
    """`(the round records, the other files)` directly under
    `<item>/trail/rounds/`, as git carries them: the records are the names
    `routing.round_number` reads, lowest round first, and the others every
    other name, sorted."""
    where = f"{item}/{routing.ROUNDS_DIR}"
    listed = worktree_files(root, where) if WORKTREE else tracked_files(root, where)
    found, others = [], []
    for name in listed:
        number = routing.round_number(name)
        if number is None:
            others.append(f"{where}/{name}")
        else:
            found.append((number, f"{where}/{name}"))
    return [rel for _, rel in sorted(found)], sorted(others)


def round_records(routing, root, item):
    """`<item>/trail/rounds/round-N.md` git carries, lowest round first."""
    return rounds_listed(routing, root, item)[0]


def unread(reader, routing, root, item, chained):
    """[(path, line, why)] for what the check did not read of a work item:
    under `chained`, each file under `trail/rounds/` that is no
    `round-N.md` (`UNREAD_FILE`) and each fence of a round record like an
    `aicd` block and not one (`blocks_of`). `main` prints them as notices;
    such a fence of `inspection.md` or `trail/gate.md` is named by
    `inspection` and `broad_gate`."""
    found = []
    if chained:
        records, others = rounds_listed(routing, root, item)
        found += [
            (rel, 0, UNREAD_FILE.format(name=rel.rsplit("/", 1)[-1])) for rel in others
        ]
        for rel in records:
            blocks_of(rel, read_record(root, rel) or "", FIELDS.ROUND_RECORD, found)
    return found


def event_payload_present():
    """True where `GITHUB_EVENT_PATH` names a file."""
    path = os.environ.get("GITHUB_EVENT_PATH")
    return bool(path) and os.path.exists(path)


def pull_request_state(root=None, which=shutil.which, run=subprocess.run):
    """(`draft` | `ready` | `unknown`, where that was read from).

    The event payload GitHub writes is the answer wherever it exists; with
    none, `gh pr view` is asked in `root`. A payload that cannot answer is
    `unknown`, which `main` judges as ready, so a harness fault is never the
    quiet way past the check."""
    path = os.environ.get("GITHUB_EVENT_PATH")
    if not path or not os.path.exists(path):
        if root is None:
            return "unknown", NO_PAYLOAD
        return pull_request_from_gh(root, which, run)
    try:
        with open(path, encoding="utf-8") as f:
            event = json.load(f)
    except (OSError, ValueError) as exc:
        return "unknown", f"the event payload would not read ({exc})"
    pr = event.get("pull_request")
    if not isinstance(pr, dict) or "draft" not in pr:
        return "unknown", "the event payload names no pull request"
    if not isinstance(pr["draft"], bool):
        return "unknown", (
            f"the event payload's `draft` is {type(pr['draft']).__name__}, "
            "not a boolean"
        )
    return ("draft" if pr["draft"] else "ready"), path


def pull_request_body():
    """`(text, where)`: the pull request's body from the event payload
    GitHub writes, the file `pull_request_state` reads the draft state from,
    and that file's path; or `(None, why)`, a clause saying why there is no
    body to read. GitHub sends `null` for an empty body, which reads as
    `""`."""
    path = os.environ.get("GITHUB_EVENT_PATH")
    if not path or not os.path.exists(path):
        return None, f"there is {NO_PAYLOAD}"
    try:
        with open(path, encoding="utf-8") as f:
            event = json.load(f)
    except (OSError, ValueError) as exc:
        return None, f"the event payload would not read ({exc})"
    pr = event.get("pull_request") if isinstance(event, dict) else None
    if not isinstance(pr, dict) or "body" not in pr:
        return None, "the event payload holds no `pull_request.body`"
    text = pr["body"]
    if text is None:
        return "", path
    if not isinstance(text, str):
        return None, f"the event payload's `body` is {type(text).__name__}, not text"
    return text, path


def pull_request_from_gh(root, which=shutil.which, run=subprocess.run):
    """(`draft` | `ready` | `unknown`, where) from `gh pr view --json isDraft`."""
    found = which(GH_DRAFT[0])
    if found is None:
        return "unknown", f"{NO_PAYLOAD}, and no `gh` on PATH to ask"
    try:
        r = run(
            [found, *GH_DRAFT[1:]],
            cwd=root,
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=GH_TIMEOUT,
        )
    except (OSError, subprocess.SubprocessError) as exc:
        return "unknown", f"{NO_PAYLOAD}, and `gh pr view` did not run ({exc})"
    if r.returncode != 0:
        said = (r.stderr or r.stdout or "").strip().partition("\n")[0].strip()
        return "unknown", (
            f"{NO_PAYLOAD}, and `gh pr view` exited {r.returncode}"
            + (f": {said}" if said else "")
        )
    try:
        answer = json.loads(r.stdout)
    except ValueError:
        answer = None
    draft = answer.get("isDraft") if isinstance(answer, dict) else None
    if not isinstance(draft, bool):
        return "unknown", (
            f"{NO_PAYLOAD}, and `gh pr view` did not say whether the pull "
            "request is a draft"
        )
    return ("draft" if draft else "ready"), "`gh pr view --json isDraft`"


def table_rows(reader, lines):
    """Every table row in already-`readable` lines, as lists of cells."""
    out = []
    for line in lines:
        cells = reader.split_row(line)
        if cells is not None:
            out.append(cells)
    return out


def reference(found):
    """`(round, finding or None)` from a reference's match."""
    number = found["finding"]
    return int(found["round"]), int(number) if number else None


def issue_of(home):
    """N where a deferral's home is exactly `#N`, else None."""
    found = ISSUE_RE.fullmatch(home or "")
    return int(found.group(1)) if found else None


def location_paths(value):
    """The paths one `location:` value names, in order: each backticked
    item to its first `:`, which the value's shape keeps out of a path. The
    value is one `lib/fields.py` already matched whole."""
    return [item.strip("`").split(":")[0] for item in value.split(", ")]


def sections_of(reader, lines, heading):
    """The index of every heading of a record's shown lines that reads
    HEADING."""
    return [i for i, said in reader.headings(lines) if said.strip() == heading]


def finding_spans(reader, lines):
    """`((start, end), [(first, stop)], error)` for the one `## Findings`
    section of a record's shown lines: where it stands, and each `### `
    section in it, from its heading to the next. `error` is the refusal for
    a record with no such section or with two, and the spans are then
    empty."""
    starts = sections_of(reader, lines, FINDINGS_HEADING)
    if not starts:
        return None, [], (0, NO_FINDINGS)
    if len(starts) > 1:
        return None, [], (starts[1] + 1, TWO_FINDINGS)
    start = starts[0]
    end = section_end(reader, lines, start)
    heads = [
        i
        for i in range(start + 1, end)
        if reader.heading_level(lines[i]) == FINDING_LEVEL
    ]
    return (start, end), list(zip(heads, [*heads[1:], end])), None


def finding_number(heading):
    """The `n` of a finding heading that reads `### <n>. <symptom>`, or
    None."""
    found = FINDING_HEADING.fullmatch(heading)
    return int(found["number"]) if found else None


def skipped_findings(reader, text, held):
    """`(line, why)` of each finding a quotation of TEXT holds, with its
    block, whose number HELD, those of the findings outside every quotation,
    skip: two fences closed with the wrong line can hold a finding of the
    record between them. One whose number none follows may be an example, and
    nothing says so."""
    lines = BLOCKS.gfm_lines(text or "")
    skipped = []
    for first, last in RECORD_LINES.record_lines(lines).quotations:
        heading = None
        for index in range(first + 1, last):
            line = lines[index]
            if reader.heading_level(line) is not None:
                number = finding_number(line.strip())
                goes_on = number is not None and any(each > number for each in held)
                heading = (index, number) if goes_on and number not in held else None
            elif heading is not None and line in RECORD_LINES.OPENERS:
                at, number = heading
                said = SKIPPED.format(number=number)
                skipped.append((at + 1, f"{lines[at].strip()} {DASH} {said}"))
                heading = None
    return skipped


def releases(root, item):
    """What a refusal of a line the check does not know says of the releases:
    the check's own, and those the work item's records at HEAD name
    (`lib/writer.py#sentence`)."""
    return WRITER.sentence(
        WRITER.own(),
        read_record(root, f"{item}/{BROAD_GATE_FILE}"),
        read_record(root, f"{item}/{INSPECTION_FILE}"),
    )


def with_releases(root, item, text, kinds, problems):
    """PROBLEMS, `[(path, line, why)]` of the record TEXT holding KINDS, with
    `releases` after each that stands where the reader refuses a line
    inside a block, or a block for what it lacks."""
    read = read_of(text or "", kinds)
    inside = {line for line, _why in read.refusals} - read.unplaced
    return [
        (rel, line, f"{why}. {releases(root, item)}" if line in inside else why)
        for rel, line, why in problems
    ]


def round_read(reader, text, rel):
    """`Parsed` for one round record: its `aicd` blocks read through
    `lib/fields.py`, placed by its headings, read once.

    Every line that module refuses is an error at its line, led by the
    finding's heading where it stands in one. The one `## Findings` section
    is split at its `### ` headings: a heading that is not `### <n>.
    <symptom>`, or whose number an earlier heading carries, is refused at the
    heading, and `finding_of` reads the rest. A round or confirmation block
    inside a finding, and a finding or close block outside every finding,
    are refused at their opener, and so is a second round block. A record
    with no round block, where nothing else was refused, is refused with
    `NO_ROUND_BLOCK` alone and read no further: it is a record of an older
    shape, or one written past the template. A finding with an error is not
    in the list, nor one holding a block the reader refused or one out of
    its place, and the findings around it are read. The headings stand on the
    lines `lib/record_lines.py` shows, by the rule the blocks are found by, so
    a finding and its block are never placed by two readings."""
    lines = RECORD_LINES.shown_lines(text)
    read = FIELDS.read(text or "", FIELDS.ROUND_RECORD)
    section, spans, error = finding_spans(reader, lines)
    held = {finding_number(lines[first].strip()) for first, _stop in spans}
    held.discard(None)

    def span_of(line):
        """The index of the span holding 1-based LINE, or None."""
        return next(
            (k for k, (first, stop) in enumerate(spans) if first < line - 1 < stop),
            None,
        )

    def led(k, why):
        return f"{lines[spans[k][0]].strip()} {DASH} {why}"

    errors, spoilt = [], set()
    for line, why in read.refusals:
        k = span_of(line)
        if k is not None:
            spoilt.add(k)
            why = led(k, why)
        errors.append((rel, line, why))
    outside, inside, rounds, confirms = [], {k: [] for k in range(len(spans))}, [], []
    for block in read.blocks:
        k = span_of(block.line)
        in_finding = block.kind in (FIELDS.FINDING_BLOCK, FIELDS.CLOSE_BLOCK)
        if k is None and in_finding:
            errors.append((rel, block.line, OUTSIDE.format(kind=block.kind.name)))
        elif k is not None and not in_finding:
            spoilt.add(k)
            said = INSIDE.format(kind=block.kind.name)
            errors.append((rel, block.line, led(k, said)))
        elif k is not None:
            inside[k].append(block)
        else:
            outside.append(block)
            if block.kind is FIELDS.ROUND_BLOCK:
                rounds.append(block)
            elif (said := block.fields[FIELDS.CONFIRMS]).match["round"]:
                confirms.append((said.line, reference(said.match)))
    if not rounds and not errors:
        return Parsed(
            [],
            [(rel, 0, NO_ROUND_BLOCK)],
            None,
            held,
            [],
            section,
            spans,
            outside,
            inside,
        )
    errors += [(rel, extra.line, SECOND_ROUND) for extra in rounds[1:]]
    if error:
        errors.append((rel, *error))
    found, numbers = [], set()
    for k, (first, _stop) in enumerate(spans):
        heading = lines[first].strip()
        number = finding_number(heading)
        if number is None or number in numbers:
            said = NO_NUMBER if number is None else SECOND_NUMBER.format(number=number)
            errors.append((rel, first + 1, led(k, said)))
            continue
        numbers.add(number)
        if k in spoilt:
            continue
        finding, said = finding_of(rel, heading, number, first, inside[k])
        errors.extend(said)
        if finding is not None:
            found.append(finding)
    errors += [(rel, *each) for each in skipped_findings(reader, text, held)]
    errors.sort(key=lambda error: error[1])
    round_block = rounds[0] if rounds else None
    return Parsed(
        found, errors, round_block, held, confirms, section, spans, outside, inside
    )


def finding_of(rel, heading, number, first, blocks):
    """`(Finding or None, errors)` for the finding numbered NUMBER whose
    HEADING stands at index FIRST, from BLOCKS, its section's finding and
    close blocks in order: a section with no finding block is refused at
    the heading, and a second finding or close block at its opener. The
    verdict is its close block's, `(OPEN, None)` where it has none, its
    `located` is its finding block's `location:` paths in the order written,
    and its `paths` are those followed by its close block's."""
    finds = [b for b in blocks if b.kind is FIELDS.FINDING_BLOCK]
    closes = [b for b in blocks if b.kind is FIELDS.CLOSE_BLOCK]
    lead = f"{heading} {DASH} "
    errors = [
        (rel, b.line, lead + SECOND_BLOCK.format(kind=b.kind.name))
        for b in (*finds[1:], *closes[1:])
    ]
    if not finds:
        errors.append((rel, first + 1, lead + NO_FINDING_BLOCK))
    if errors:
        return None, sorted(errors, key=lambda error: error[1])
    said = finds[0].fields
    located = location_paths(said[FIELDS.LOCATION].value)
    paths = list(located)
    if closes:
        closed = closes[0].fields
        verdict = closed[FIELDS.VERDICT]
        word = verdict.value.split(" ", 1)[0]
        kind = (word, verdict.match["commit"] or verdict.match["home"])
        line = verdict.line
        if FIELDS.LOCATION in closed:
            paths += location_paths(closed[FIELDS.LOCATION].value)
    else:
        kind, line = (OPEN, None), first + 1
    regression, reopens = said.get(FIELDS.REGRESSION), said.get(FIELDS.REOPENS)
    return (
        Finding(
            line,
            heading,
            number,
            kind,
            paths,
            reference(regression.match) if regression else None,
            regression.line if regression else None,
            reference(reopens.match) if reopens else None,
            reopens.line if reopens else None,
            first + 1,
            located,
        ),
        [],
    )


def record_findings(reader, text, rel):
    """`(findings, errors)` of one round record through `round_read`: the
    one reader the arm and the panel read a record
    through, so a block refused for where it stands, or a record
    naming no commit it reviewed, fails closed for each of them."""
    parsed = round_read(reader, text, rel)
    return parsed.findings, parsed.errors


def round_of(reader, text, rel, number):
    """`(Round, errors)` for one record through `round_read`: its findings,
    the number of every `### <n>. ` heading of its `## Findings`, read or
    refused, so a reference to a refused finding still names one it holds,
    its `confirms:` references, and its round block's commit. A record
    whose round block was refused, or holds none, has no target."""
    parsed = round_read(reader, text, rel)
    block = parsed.round
    target = block.fields[FIELDS.TARGET].match["commit"] if block else None
    read = Round(rel, number, parsed.findings, parsed.held, parsed.confirms, target)
    return read, parsed.errors


def channel(rounds, read_at_head=lambda finding: False, count=""):
    """[(path, line, problem)] for what one round owes the next, over an
    item's records in number order.

    Every reference a record writes — a `confirms:` line, a `reopens:` line,
    a `regression:` line — names an earlier record of the item and, where it
    names a finding, one that record holds; the first record writes none.
    Every finding of a record at `fixed <commit>` or `rejected` is named by
    the next record's `confirms:`, `reopens:` or `regression:` lines, or
    refused at its own heading. A `rejected` finding of the last record, and
    a `fixed` one `read_at_head` does not pass, is refused as owing a
    verifying round, since nothing after it read the fix or the rejection,
    the refusal of a `fixed` one ending with COUNT where it is given.
    `records` passes it a `fixed` finding located in the work item's own
    records alone whose commit touched them alone, or whose close the base
    holds (`lib/merged_rounds.py`), and each `fixed` one where the commits
    of one parent after the last record are small by count and no merge after it owes the verifying round (a merge whose
    resolution changed a path outside the work item's directory, or cannot
    be read, owes it whatever the count), which the inspector reads at HEAD
    in the first case, and hands it as COUNT why those commits are not
    small. A `deferred` finding owes nothing."""
    problems = []
    by_number = {r.number: r for r in rounds}
    for k, here in enumerate(rounds):
        references = sorted(
            [*here.confirms]
            + [(f.regression_line, f.regression) for f in here.findings if f.regression]
            + [(f.reopens_line, f.reopens) for f in here.findings if f.reopens],
        )
        for line, (n, m) in references:
            said = f"round-{n}" + (f"#{m}" if m else "")
            if k == 0:
                why = (
                    f"names `{said}` in the first record: there is no earlier "
                    f"round to name, so it holds no `{FIELDS.CONFIRMS}`, "
                    f"`{FIELDS.REOPENS}` or `{FIELDS.REGRESSION}` line, and what "
                    "it confirms is prose"
                )
            elif n >= here.number or n not in by_number:
                why = (
                    f"names `{said}`, which is not an earlier record of this work item"
                )
            elif m is not None and m not in by_number[n].held:
                why = f"names `{said}`, and round-{n}.md holds no finding {m}"
            else:
                continue
            problems.append((here.path, line, why))
        if k == 0:
            continue
        before = rounds[k - 1]
        named = {(n, m) for _line, (n, m) in references if m is not None}
        for f in before.findings:
            owed = f.verdict[0] in (FIXED, REJECTED)
            if owed and (before.number, f.number) not in named:
                problems.append(
                    (
                        before.path,
                        f.heading_line,
                        f"{f.heading} {DASH} reads `{FIELDS.VERDICT} "
                        f"{' '.join(x for x in f.verdict if x)}`, and the next "
                        f"record, {here.path}, names it on no `{FIELDS.CONFIRMS}`, "
                        f"`{FIELDS.REOPENS}` or `{FIELDS.REGRESSION}` line: one of "
                        f"them reads `round-{before.number}#{f.number}`",
                    )
                )
    if rounds:
        last = rounds[-1]
        for f in last.findings:
            if f.verdict[0] == REJECTED or (
                f.verdict[0] == FIXED and not read_at_head(f)
            ):
                why = f"; {count}" if count and f.verdict[0] == FIXED else ""
                problems.append(
                    (
                        last.path,
                        f.line,
                        f"{f.heading} {DASH} reads `{FIELDS.VERDICT} "
                        f"{' '.join(x for x in f.verdict if x)}` in the last "
                        f"record, and no round after it read it: "
                        f"{VERIFYING_ROUND}{why}",
                    )
                )
    return problems


def touched(root, commit):
    """The paths `commit` changed, the root commit's included, or None
    where git cannot say."""
    out = git(
        root, "diff-tree", "--no-commit-id", "--name-only", "-r", "--root", "-z", commit
    )
    if out is None:
        return None
    return [path for path in out.split("\0") if path]


def under(path, located):
    """True where `path` is `located` or lies under it."""
    stem = located.rstrip("/")
    return path == stem or path.startswith(f"{stem}/")


def located_in_records(item, f):
    """True where finding `f` names at least one path and every path its
    `location:` names lies under `item/`, the work item's own records. A
    finding located in code is read by a round whatever its fix touched."""
    return bool(f.paths) and all(under(q, item) for q in f.paths)


def records_only(root, item, commit):
    """True where `commit` changed at least one path and every path it
    changed lies under `item/`, the work item's own records; False where it
    changed a path outside them, nothing, or git cannot say."""
    changed = touched(root, commit)
    return bool(changed) and all(under(p, item) for p in changed)


def is_ancestor(root, sha, ref):
    """True where `sha` is `ref` or an ancestor of it."""
    return git(root, "merge-base", "--is-ancestor", sha, ref) is not None


def follows(root, sha, base, item, pathspecs=None, merges_only=False):
    """None where `sha` is HEAD or every commit after it on the branch
    touches only `item/`; else why not. With PATHSPECS, the broad gate's
    input (`lib/config.py#gate_input`), a commit counts where it touches a
    path git selects by them that is no closing record, in place of one
    outside `item/`; a `decisions.md` in which it changes left steps alone
    (`lib/left_steps.py#alone`) is read as one.

    `("unseen", sha, "")` for a commit this repository cannot resolve,
    `("off", sha, "")` for one HEAD does not descend from, `("after",
    commit, path)` for the first commit of one parent after it, oldest
    first, touching such a `path`. Without PATHSPECS a merge is read by its
    resolution (`lib/merge_resolution.py`): `("merge", merge, path)` where
    that changed a `path` outside `item/`, and `("unreadable", merge, why)`
    where it cannot be read, which counts as one that changed such a path.
    With PATHSPECS a merge is not read, the broad gate reading trees alone.
    With MERGES_ONLY a commit of one parent is not read, which is the walk
    for the merges that follow a tail of such commits `lib/small_change.py`
    took as small by count: a merge owes the round whatever the count, and
    the first commit of one parent must not hide it.
    The base's own commits are not the branch's."""
    full = git(root, "rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}")
    if full is None:
        return ("unseen", sha, "")
    full = full.strip()
    if not is_ancestor(root, full, "HEAD"):
        return ("off", sha, "")
    out = git(
        root, "rev-list", "--reverse", "--parents", "HEAD", f"^{full}", f"^{base}"
    )
    selected = () if pathspecs is None else ("--", *pathspecs)
    closing = closing_records(item)
    for line in (out or "").splitlines():
        later, *parents = line.split()
        if len(parents) > 1:
            if pathspecs is not None:
                continue
            reading = MERGE_RESOLUTION.read(root, later)
            if reading.why is not None:
                return ("unreadable", later, reading.why)
            for path in reading.paths:
                if not path.startswith(f"{item}/"):
                    return ("merge", later, path)
            continue
        if merges_only:
            continue
        touched = git(
            root,
            "diff-tree",
            "--no-commit-id",
            "--name-only",
            "-r",
            "-z",
            later,
            *selected,
        )
        for path in (touched or "").split("\0"):
            if not path:
                continue
            if path in closing if pathspecs is not None else path.startswith(f"{item}/"):
                continue
            if path == f"{item}/{LEFT_STEPS.RECORD}" and LEFT_STEPS.alone(root, item, later):
                continue
            return ("after", later, path)
    return None


class ClosingRecords:
    """The closing records of the work item at ITEM: `path in records` is
    true for each of `CLOSING_RECORDS` under `item/` and for each file directly
    in `item/` whose name matches `PR_BODY_PATTERN`, a path compared letter for
    letter as git prints it from the repository's top; and, with STEPS, for
    its `decisions.md`."""

    def __init__(self, item, steps=False):
        self.prefix = f"{item}/"
        self.names = (*CLOSING_RECORDS, *([LEFT_STEPS.RECORD] if steps else []))

    def __contains__(self, path):
        if not path.startswith(self.prefix):
            return False
        name = path[len(self.prefix):]
        if name in self.names:
            return True
        return "/" not in name and fnmatch.fnmatchcase(name, PR_BODY_PATTERN)


def closing_records(item):
    """The closing records of the work item at ITEM (`ClosingRecords`)."""
    return ClosingRecords(item)


def closing_since(root, item, sha, base, differ):
    """The closing records of the work item at ITEM over the range from `sha`
    to HEAD, whose trees differ at the paths DIFFER: `closing_records`, with
    `decisions.md` among them where it is one of DIFFER and every change of it
    in the range leaves the inspection standing (`lib/left_steps.py#since`)."""
    record = f"{item}/{LEFT_STEPS.RECORD}"
    return ClosingRecords(item, record in differ and LEFT_STEPS.since(root, item, sha, base))


def follows_reason(found, what, beyond="outside the work item's records"):
    """The sentence `follows`'s answer is refused with, about `what`; BEYOND
    says what the path touched is."""
    kind, sha, path = found
    if kind == "unseen":
        return f"{what} names `{sha}`, which this repository cannot resolve"
    if kind == "off":
        return f"{what} names `{sha}`, which HEAD does not descend from"
    if kind == "merge":
        return (
            f"{what} is behind HEAD: the resolution of merge `{sha[:8]}` after it "
            f"changed `{path}`, {beyond}"
        )
    if kind == "unreadable":
        return (
            f"{what} is behind HEAD: the resolution of merge `{sha[:8]}` after it "
            f"cannot be read: {path}"
        )
    return f"{what} is behind HEAD: commit {sha[:8]} after it touches `{path}`, {beyond}"


def nul_paths(out):
    """The paths a `git ... -z` listing names, in its order, and none where
    git could not say."""
    return [path for path in (out or "").split("\0") if path]


def written_since(root, full, base):
    """`(own, resolved, unread)` of the commits `git rev-list --reverse
    --parents HEAD ^<full> ^<base>` lists, the oldest first: OWN, the paths
    a commit of one parent, or a root commit, changed (`touched`); RESOLVED,
    each path a merge's resolution changed (`lib/merge_resolution.py`), with
    the oldest merge that changed it; and UNREAD, `(merge, why)` for each
    merge whose resolution cannot be read, the oldest first. The commits of
    the base a merge brought are not listed, and the content git's own merge
    of them gave is no merge's resolution."""
    own, resolved, unread = set(), {}, []
    listed = git(root, "rev-list", "--reverse", "--parents", "HEAD", f"^{full}", f"^{base}")
    for line in (listed or "").splitlines():
        commit, *parents = line.split()
        if len(parents) < 2:
            own.update(touched(root, commit) or ())
            continue
        reading = MERGE_RESOLUTION.read(root, commit)
        if reading.why is not None:
            unread.append((commit, reading.why))
        for path in reading.paths:
            resolved.setdefault(path, commit)
    return own, resolved, unread


def dropped_unmerged(root, before, after):
    """The paths a merge of the base may have left HEAD without the base's
    content at, where git cannot merge the commits a name shares with the
    base: each path that differs between HEAD and a commit of AFTER, the ones
    HEAD shares, and between a commit of BEFORE, the ones the cleared commit
    shared, and one of AFTER. None where the two are the same commits."""
    if before == after:
        return []
    differ = ("diff", "--name-only", "--no-renames", "-z")
    still, based = {}, set()
    for shares in after:
        still.update(dict.fromkeys(nul_paths(git(root, *differ, shares, "HEAD"))))
        for shared in before:
            based.update(nul_paths(git(root, *differ, shared, shares)))
    return [path for path in still if path in based]


def since_cleared(root, sha, item, base, against):
    """None where the inspection of `sha` holds at HEAD for `item/`; else why
    not: what `moved_since` answers, and where that is None, `("dropped",
    sha, path)` for the first path `lib/base_gained.py` gives, at which HEAD
    took back work BASE gained after the inspection. AGAINST is the word the
    verdict's `target:` line holds after `against`; where it names no commit
    BASE still holds, `moved_since` alone answers. Owlery's daemon reads the
    same paths and merges (`commit-reads.ts#pathsSinceCleared`)."""
    found = moved_since(root, sha, item, base)
    if found is not None:
        return found
    commit = BASE_GAINED.recorded(root, against, base)
    if commit is None:
        return None
    full = git(root, "rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}").strip()
    for path in BASE_GAINED.read(root, full, commit, base, item):
        return ("dropped", full, path)
    return None


def moved_since(root, sha, item, base):
    """None where neither the content at HEAD that moved since `sha` nor the
    base's content HEAD does not hold lapses the inspection of `sha` for
    `item/`; else which does. A closing record is one of `closing_since`,
    `decisions.md` among them where only left steps changed in it.

    The inspection lapses at a merge after `sha` whose resolution cannot be
    read (`lib/merge_resolution.py`), which counts as one that changed a
    path outside `item/`. It lapses at a path the pull request still
    changes, one `git diff <fork> HEAD` names, `<fork>` being the state HEAD
    and `<base>` last shared (`lib/shared_state.py`), that is no closing record of `item/`, whose
    content at HEAD moved since `sha` (`git diff <sha> HEAD` names it), and
    that a commit of the branch's own or a merge's resolution after `sha`
    changed (`written_since`), or, outside `item/`, whose content on the
    base moved since `sha` forked from it (`git diff <sha's fork> <fork>`
    names it, `<sha's fork>` being the state `sha` and `<base>` last
    shared). It also
    lapses at a path the pull request no longer changes, that is no closing
    record, whose content at HEAD moved since `sha`, and whose content on
    the base did not move since `sha` forked from it: a commit after `sha`,
    a merge's resolution among them, took the pull request's change there
    back. Where the base's content there moved too, it lapses only at a path
    the pull request changed at `sha` (`git diff <sha's fork> <sha>` names
    it) that a commit of the branch's own or a merge's resolution after
    `sha` wrote: that took the inspected change back to the base's content.
    A path whose content at HEAD git's own merge of the base gave, which no
    commit of the branch's own and no resolution changed, joins
    changes the inspection and the base's own pull request cleared, so a
    merge of the base whose resolution git made keeps the inspection, and
    the broad gate arm reads the tree the merge left (`broad_gate`); the
    branch's own commits after `sha` are read by the rounds arm and the
    broad gate arm as well, and a merge's resolution by the rounds arm
    (`follows`). A path at which git's own merge of the shared commits
    conflicts is read as one whose content on the base moved, where HEAD and
    `sha` share different commits with the base, since the state's content
    there is none the two shared. `base` is the
    check's baseline, a ref the checkout resolves; where git names no commit
    HEAD or `sha` shares with it, or cannot merge the ones either shares,
    every path but a closing record at which the trees of `sha` and HEAD
    differ lapses the inspection, and in the second of these so does each
    path `dropped_unmerged` gives. `("unseen",
    sha, "")` for a commit this repository cannot resolve, `("off", sha,
    "")` for one HEAD does not descend from, `("unread", sha, merge, why)`
    for the oldest merge whose resolution cannot be read, and otherwise for
    the first path that lapses it, in the order `git diff <fork> HEAD`
    prints them and then, of the paths the pull request no longer changes,
    in the order `git diff <sha> HEAD` prints them, `("differs", sha,
    path)` where HEAD's content there moved and a commit of the branch's
    own changed it or took the change back, `("resolved", sha, path,
    merge)` where HEAD's content there moved and only the resolution of
    MERGE, the oldest that did, changed it, and `("dropped", sha, path)`
    where the base's content moved."""
    full = git(root, "rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}")
    if full is None:
        return ("unseen", sha, "")
    full = full.strip()
    if not is_ancestor(root, full, "HEAD"):
        return ("off", sha, "")
    moved = nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", full, "HEAD"))
    allowed = closing_since(root, item, full, base, moved)
    head_shares = SHARED_STATE.read(root, "HEAD", base)
    sha_shares = SHARED_STATE.read(root, full, base)
    if head_shares.state is None or sha_shares.state is None:
        for path in moved:
            if path not in allowed:
                return ("differs", full, path)
        for path in dropped_unmerged(root, sha_shares.commits, head_shares.commits):
            if path not in moved and path not in allowed and not under(path, item):
                return ("dropped", full, path)
        return None
    fork, left = head_shares.state, sha_shares.state
    # The paths at which a state holds no content the two shared, read as ones
    # the base moved: a state git wrote over a conflict holds its marks or one
    # side there.
    doubtful = set()
    if head_shares.commits != sha_shares.commits:
        doubtful.update(sha_shares.conflicts, head_shares.conflicts)
    own, resolved, unread = written_since(root, full, base)
    if unread:
        merge, why = unread[0]
        return ("unread", full, merge, why)
    held = set(moved)
    based = set(nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", left, fork)))
    still = nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", fork, "HEAD"))
    kept = set(still)
    conflicted = [p for p in head_shares.conflicts if p in doubtful and p not in kept]
    for path in (*still, *conflicted):
        if path in allowed:
            continue
        if path in held:
            if path not in kept:
                continue
            if path in own:
                return ("differs", full, path)
            if path in resolved:
                return ("resolved", full, path, resolved[path])
            continue
        if (path in based or path in doubtful) and not under(path, item):
            return ("dropped", full, path)
    # At a path of `moved` the pull request no longer changes, HEAD holds the
    # base's fork's content. Where the base never moved it, a commit after
    # `sha`, a merge's resolution among them, took the pull request's change
    # there back. Where the base moved it too, the inspection lapses only
    # where the pull request changed the path at `sha` and a commit of the
    # branch's own or a merge's resolution wrote it since: that took the
    # inspected change back to the base's content.
    inspected = set(nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", left, full)))
    inspected |= doubtful
    for path in moved:
        if path in allowed or path in kept:
            continue
        if path not in based:
            return ("differs", full, path)
        if path not in inspected:
            continue
        if path in own:
            return ("differs", full, path)
        if path in resolved:
            return ("resolved", full, path, resolved[path])
    return None


# What the inspection arm says of an inspection that lapsed at HEAD, after
# the reason `since_cleared` gives.
LAPSED_SAYS = "the inspection lapsed: {why}; a new inspection is owed at HEAD"


def since_cleared_reason(found, cleared):
    """The sentence `since_cleared`'s answer is refused with: that the
    inspection lapsed where the newest verdict block reads `cleared`, and that the
    inspection is behind HEAD where it does not. It names the path, and
    whether HEAD's content there moved after the cleared commit, by a commit
    or by a merge's resolution, which it names, or the base's content moved
    after that commit forked from it; or it names the merge whose resolution
    cannot be read, and why."""
    kind, sha = found[0], found[1]
    if kind == "resolved":
        path, merge = found[2], found[3]
        if not cleared:
            return (
                f"the inspection is behind HEAD: the resolution of merge "
                f"`{merge[:7]}` changed `{path}` after the commit it names, "
                f"`{sha[:7]}`, outside the closing records"
            )
        return LAPSED_SAYS.format(
            why=(
                f"the resolution of merge `{merge[:7]}` changed `{path}` after "
                f"the cleared commit `{sha[:7]}`, outside the closing records"
            )
        )
    if kind == "unread":
        merge, why = found[2], found[3]
        if not cleared:
            return (
                f"the inspection is behind HEAD: the resolution of merge "
                f"`{merge[:7]}` after the commit it names, `{sha[:7]}`, cannot "
                f"be read: {why}"
            )
        return LAPSED_SAYS.format(
            why=(
                f"the resolution of merge `{merge[:7]}` after the cleared commit "
                f"`{sha[:7]}` cannot be read: {why}"
            )
        )
    path = found[2]
    if not cleared:
        if kind == "differs":
            return (
                f"the inspection is behind HEAD: `{path}` changed after the commit "
                f"it names, `{sha[:7]}`, outside the closing records"
            )
        if kind == "dropped":
            return (
                f"the inspection is behind HEAD: the base's `{path}` changed after "
                f"the commit it names, `{sha[:7]}`, forked from it, and HEAD does "
                "not hold the base's content there"
            )
        return follows_reason(found, "the inspection")
    if kind == "unseen":
        why = f"this repository cannot resolve the cleared commit `{sha}`"
    elif kind == "off":
        why = f"HEAD does not descend from the cleared commit `{sha[:7]}`"
    elif kind == "dropped":
        why = (
            f"the base's `{path}` changed after the cleared commit `{sha[:7]}` "
            "forked from it, and HEAD does not hold the base's content there"
        )
    else:
        why = (
            f"`{path}` changed after the cleared commit `{sha[:7]}`, outside the "
            "closing records"
        )
    return LAPSED_SAYS.format(why=why)


def frame_foot(reader, text):
    """(the `Framed` mark as (when, who) or None, [(when, who, round)] for
    every `Reframed` line under it), read from the last non-empty line up."""
    reframes = []
    for line in reversed(BLOCKS.gfm_lines(text or "")):
        line = line.strip()
        if not line:
            continue
        r = REFRAME_RE.match(line)
        if r:
            reframes.append(tuple(group.strip() for group in r.groups()))
            continue
        m = MARK_RE.match(line)
        mark = (m.group(1).strip(), m.group(2).strip()) if m else None
        return mark, list(reversed(reframes))
    return None, list(reversed(reframes))


def frame(reader, routing, root, item, declared):
    """[problem] for a declaration that says a framer drew the frame."""
    if declared.get("planning") != routing.BY_FRAMER:
        return []
    who = f"`{routing.PLANNING} | {routing.BY_FRAMER}`"
    problems = []
    spec = read_record(root, f"{item}/{SPEC_FILE}")
    if spec is None:
        problems.append(f"declares {who} and git carries no {item}/{SPEC_FILE}")
    if read_record(root, f"{item}/{PLAN_FILE}") is None:
        problems.append(f"declares {who} and git carries no {item}/{PLAN_FILE}")
    if spec is None:
        return problems
    mark, reframes = frame_foot(reader, spec)
    if mark is None:
        problems.append(
            f"{item}/{SPEC_FILE} does not end with `Framed <date> by <who>, before "
            "the build.`, with any `Reframed <date> by <who>, after round <N>.` "
            "lines under it"
        )
    elif mark[1] != routing.BY_FRAMER:
        problems.append(
            f"{item}/routing.md says {who} and {item}/{SPEC_FILE}'s mark says `{mark[1]}`"
        )
    for when, by, n in reframes:
        line = f"`Reframed {when} by {by}, after round {n}.`"
        if by != routing.BY_FRAMER:
            problems.append(
                f"{item}/routing.md says {who} and {item}/{SPEC_FILE}'s foot says {line}"
            )
    return problems


RULE_CHANGES_SAYS = (
    "`## Rule changes` does not parse, so `settle` cannot group this design by the "
    "sections it names and the settle has to read it whole: {reason}"
)
# A line `rule_changes.parse` names as one it did not read, with its reason,
# and a line of a `to` that `rules.py#unread_lines` names.
RULE_CHANGES_UNREAD = "not read: {why}"
# A check line inside an `add` or `change` `to` that `rules.py` refuses.
CHECK_LINE_SAYS = (
    "`.github/scripts/rules.py`, the reader `rules.py --check` uses, refuses "
    "this check line, which the settle writes into `{file}` as it stands: {why}"
)
# A string constant of a test that an operation takes out of the policy root
# and its `to` does not hold (`rule_changes.py#pins`), named at the `from`.
PIN_SAYS = (
    "a test pins text this operation takes out of `{file}`: `{test}:{line}` "
    'holds "{literal}", and the `to` does not'
)
# A run of `passages.py#WINDOW` words a `to` shares with another rule document
# (`rule_changes.py#copies`), named at the `to`.
COPY_SAYS = (
    "this `to` repeats a passage of `{path}`: {count} of its runs of {window} "
    'words stand there, one of them "{run}"'
)
# A test file the pin reading could not parse or decode, after `not read: `.
TEST_UNREAD = "`{path}` could not be read as Python ({why}), so no pin in it is named"
# A rule document the copy reading could not open or decode, after `not read: `.
DOCUMENT_UNREAD = "`{path}` could not be read ({why}), so no copy of it is named"
# The section a `remove` with no `from` takes out, which the pin reading could
# not read in the working tree, after `not read: `.
SECTION_UNREAD = (
    "the section `{section}` of `{file}` that this `remove` takes out could not "
    "be read ({why}), so no pin in it is named"
)
# A listing of tracked files git could not make, after `not read: `.
LISTING_UNREAD = (
    "git could not list the tracked files `{pathspec}` matches, so none of them "
    "is read for a {what}"
)
# The operations whose `to` the settle writes into the policy root.
WRITES_A_TO = ("add", "change")


class Unreadable(Exception):
    """A reader of a design could not run, and the sentence says why."""


_check_lines = None


def check_lines_reader():
    """`CHECK_LINES_READER`, loaded once, or Unreadable naming it."""
    global _check_lines
    if _check_lines is None:
        try:
            _check_lines = sibling.load(CHECK_LINES_READER)
        except (OSError, SyntaxError, ImportError, SystemExit) as exc:
            raise Unreadable(
                f"the check-line reader `.github/scripts/rules.py` would not load "
                f"({exc})"
            ) from None
    return _check_lines


def check_lines_in(root, rel, ops, notices=None):
    """[(path, line, problem)] for each check line inside the `to` of an
    `add` or `change` of OPS, a design's operations at REL, that
    `rules.py#refused_lines` refuses, at its line in the design (`Op.lines`),
    its targets resolved in the tree at ROOT. Each line of such a `to` that
    `rules.py#unread_lines` names goes to NOTICES. A `from` is not read: the
    settle writes none into the policy root. Unreadable where `rules.py`
    will not load or cannot read the tree."""
    found = []
    for op in ops:
        if op.kind not in WRITES_A_TO:
            continue
        numbers = [number for number, _ in op.lines["to"]]
        text = "\n".join(said for _, said in op.lines["to"])
        checks = check_lines_reader()
        try:
            refused = checks.refused_lines(root, text)
            unread = checks.unread_lines(text)
        except checks.Unreadable as exc:
            raise Unreadable(
                f"`.github/scripts/rules.py` could not read the check lines of "
                f"{rel}: {exc}"
            ) from None
        found += [
            (rel, numbers[n - 1], CHECK_LINE_SAYS.format(file=op.file, why=why))
            for n, _heading, why in refused
        ]
        if notices is not None:
            notices.extend(
                (rel, numbers[n - 1], RULE_CHANGES_UNREAD.format(why=why))
                for n, _heading, why in unread
            )
    return found


def _tracked(root, pathspec, unread, what):
    """The paths git tracks under ROOT that PATHSPEC matches; where git cannot
    list them, [] and a notice on UNREAD naming WHAT goes unread."""
    out = git(root, "ls-files", "-z", "--", pathspec)
    if out is None:
        why = LISTING_UNREAD.format(pathspec=pathspec, what=what)
        unread.append(("", 0, RULE_CHANGES_UNREAD.format(why=why)))
        return []
    return [p for p in out.split("\0") if p]


# What stops the pin reading of one test file: it cannot be opened or decoded,
# or `ast.parse` refuses it or gives up on its nesting.
TEST_UNREADABLE = (
    OSError,
    UnicodeDecodeError,
    SyntaxError,
    ValueError,
    RecursionError,
    MemoryError,
)


def _read_tree(rules, root):
    """What the pin and copy reading reads of the working tree at ROOT:
    `literals`, `[(path, line, text)]` of every tracked `*.py` under `tests/`
    (`rule_changes.py#literals`); `documents`, `{path: text}` of every
    tracked rule document (`passages.py#in_corpus`); and `unread`, a notice
    for each listing git could not make and, at line 0, for each such test
    or document that could not be opened, decoded or parsed. A file git
    lists and the tree has deleted is skipped: it is no file of the tree the
    settle writes into. A limit, not read for: a tracked path whose name is
    not UTF-8 reaches here with U+FFFD in place of its bytes, since `git()`
    decodes with `errors="replace"`, so it does not open and is skipped as
    deleted, unnamed; a rule document or a test with such a name is a shape
    outside the flow this check serves."""
    literals, unread, documents = [], [], {}
    for path in _tracked(root, "tests/*.py", unread, "pin"):
        try:
            with open(os.path.join(root, *path.split("/")), encoding="utf-8") as f:
                found = rules.literals(f.read())
        except FileNotFoundError:
            continue
        except TEST_UNREADABLE as exc:
            why = TEST_UNREAD.format(path=path, why=type(exc).__name__)
            unread.append((path, 0, RULE_CHANGES_UNREAD.format(why=why)))
            continue
        literals += [(path, line, text) for line, text in found]
    in_corpus = rules.passages().in_corpus
    for path in _tracked(root, "*.md", unread, "copy"):
        if not in_corpus(path):
            continue
        try:
            with open(os.path.join(root, *path.split("/")), encoding="utf-8") as f:
                documents[path] = f.read()
        except FileNotFoundError:
            continue
        except (OSError, UnicodeDecodeError) as exc:
            why = DOCUMENT_UNREAD.format(path=path, why=type(exc).__name__)
            unread.append((path, 0, RULE_CHANGES_UNREAD.format(why=why)))
    return {"literals": literals, "unread": unread, "documents": documents}


def _section_text(rules, root, op):
    """`(text, None)` for the section OP takes out, as its document in the
    working tree at ROOT holds it (`rule_changes.py#section_lines`), or
    `(None, why)` where the document cannot be opened or decoded, or the
    section is not there once."""
    try:
        with open(os.path.join(root, *op.file.split("/")), encoding="utf-8") as f:
            text = f.read()
    except FileNotFoundError:
        text = None
    except (OSError, UnicodeDecodeError) as exc:
        return None, type(exc).__name__
    span, why = rules.section_lines(text, op.section)
    if span is None:
        return None, why
    return "\n".join(BLOCKS.gfm_lines(text)[span[0] - 1 : span[1]]), None


def pins_and_copies_in(reader, root, rel, ops, sources):
    """[(path, line, notice)] for OPS, a design's operations at REL, refusing
    nothing: each test literal an operation takes out of the policy root and
    its `to` does not hold (`rule_changes.py#pins`), at the first line of its
    `from`, or at the operation's line for a `remove` with no `from`, which
    takes its section out whole; and each rule document an `add` or `change`
    `to` shares a run of `passages.py#WINDOW` words with
    (`rule_changes.py#copies`), at the `to`'s first line. The tests and the
    rule documents are read from the working tree at ROOT once per run, into
    SOURCES (`_read_tree`), and the first call returns the notices for what
    could not be read there. A copy is counted in each document as all three
    kinds of the design's operations leave it, each `change`'s `from`
    replaced by its `to`, each text a `remove` takes out removed, and each
    other `add`'s `to` added (`rule_changes.py#copies`), so a passage the
    design moves is no copy, one a `change` keeps in its `to` still is, and
    one two `add`s put into two documents is one in each. A section a
    `remove` with no
    `from` cannot read is named as not read at the operation's line."""
    if not ops:
        return []
    rules = rule_changes_reader()
    out = []
    if not sources:
        sources.update(_read_tree(rules, root))
        out += sources["unread"]
    window = rules.passages().WINDOW
    taking, gone = [], {}
    for op in ops:
        if op.old is not None:
            taken, at = op.old, op.lines["from"][0][0]
        elif op.kind == "remove":
            taken, why = _section_text(rules, root, op)
            at = op.line
            if taken is None:
                said = SECTION_UNREAD.format(file=op.file, section=op.section, why=why)
                out.append((rel, at, RULE_CHANGES_UNREAD.format(why=said)))
        else:
            taken, at = None, op.line
        taking.append((op, taken, at))
        if taken:
            # What the settle leaves in OP's file: a `change` puts its `to`
            # where its `from` stood, and a `remove` puts nothing there.
            gone.setdefault(op.file, []).append((taken, op.new))
        elif op.kind == "add" and op.new:
            # An `add` takes nothing out and puts its `to` into OP's file.
            gone.setdefault(op.file, []).append((None, op.new))
    for op, taken, at in taking:
        out += [
            (rel, at, PIN_SAYS.format(file=op.file, test=t, line=n, literal=said))
            for t, n, said in rules.pins(op, taken, sources["literals"])
        ]
        out += [
            (
                rel,
                op.lines["to"][0][0],
                COPY_SAYS.format(path=path, count=count, window=window, run=run),
            )
            for path, count, run in rules.copies(op, sources["documents"], gone)
        ]
    return out


def rule_changes_reader():
    """`RULE_CHANGES_READER`, as `lib/sibling.py#load` returns it, loaded on
    first use. An absent file is the loader's `SystemExit(2)`, which
    `rule_changes_of` catches beside a module that raises."""
    return sibling.load(RULE_CHANGES_READER)


def policy_root(root):
    """The policy root of the repository at ROOT: `lib/config.py#policy_root`
    of the `agentory/` root `lib/optin.py#home_at` resolves there."""
    config = sibling.load("lib/config.py")
    return config.policy_root(OPTIN.home_at(root, OPTIN.git_common_dir(root)))


def rule_changes_read(reader, root, item, notices=None, sources=None):
    """[(path, line, problem)] for the work item's `frame/design.md` whose
    `## Rule changes` section `rule_changes.parse`, the one reader `settle`
    groups by, refuses, with `releases` after an error of an operation and
    not after one of the Markdown (`rule_changes.of_the_markdown`), or, where
    it parses, for each check line inside an `add` or `change` `to` that
    `rules.py` refuses (`check_lines_in`); [] where git carries no design.
    Each line the parser names as one it did
    not read, and each line of a `to` `rules.py` names so, goes to NOTICES
    (`RULE_CHANGES_UNREAD`), and so does each test pin and copy of its
    operations (`pins_and_copies_in`), read into SOURCES. The reader is
    reached through `rule_changes_reader`, which raises where it will not
    load."""
    rel = f"{item}/{SPEC_FILE}"
    text = read_record(root, rel)
    if text is None:
        return []
    changes = rule_changes_reader()
    parsed = changes.parse(text, policy_root(root))
    if notices is not None:
        notices.extend(
            (rel, line, RULE_CHANGES_UNREAD.format(why=why))
            for line, why in parsed.unread
        )
    found = [
        (
            rel,
            line,
            RULE_CHANGES_SAYS.format(reason=reason)
            + ("" if changes.of_the_markdown(reason) else f". {releases(root, item)}"),
        )
        for line, reason in parsed.errors
    ] + check_lines_in(root, rel, parsed.ops or [], notices)
    if notices is not None:
        notices.extend(
            pins_and_copies_in(
                reader, root, rel, parsed.ops or [], {} if sources is None else sources
            )
        )
    return found


def rule_changes_of(reader, root, items, notices=None, sources=None):
    """[(path, line, problem)] from `rule_changes_read` over every work item
    directory of ITEMS, its notices going to NOTICES and what it reads of the
    tree to SOURCES, or None where a reader would not load or could not
    read, which is said on stderr."""
    found = []
    try:
        for item in items:
            found.extend(rule_changes_read(reader, root, item, notices, sources))
    except (OSError, SyntaxError, ImportError, SystemExit) as exc:
        print(
            f"chain-check: the rule-changes reader would not load ({exc})",
            file=sys.stderr,
        )
        return None
    except Unreadable as exc:
        print(f"chain-check: {exc}", file=sys.stderr)
        return None
    return found


def edited_work_items(root, base, paths, moved, work_items):
    """The work item directories whose `frame/design.md` this pull request's
    own commits add or change: each path of PATHS that is
    `<WORK_ITEMS>/<id>/frame/design.md` exactly, WORK_ITEMS the `/`-joined
    directory of the work items, is not in MOVED, and that `carried_by`
    leaves this pull request's, in the order of PATHS."""
    depth = len(work_items.split("/")) + 1 + len(SPEC_FILE.split("/"))
    return [
        p[: -len(SPEC_FILE) - 1]
        for p in paths
        if p.startswith(f"{work_items}/")
        and len(p.split("/")) == depth
        and p.endswith(f"/{SPEC_FILE}")
        and p not in moved
        and carried_by(root, base, p) is None
    ]


def verdict_problems(root, path, f):
    """[(path, line, problem)] for one finding's verdict: no close block, at
    its heading; a `fixed` whose commit HEAD does not descend from; a
    `fixed` whose commit changed no path the finding's or its close's
    `location:` names or lies under, named with what it did change.
    `records` asks it of no close the base already holds
    (`lib/merged_rounds.py`)."""
    kind, commit = f.verdict
    if kind == OPEN:
        return [(path, f.line, f"{f.heading} {DASH} {OPEN_SAYS}")]
    if kind != FIXED:
        return []
    said = f"{f.heading} {DASH} reads `{FIELDS.VERDICT} {FIXED} {commit}`, and "
    if not is_ancestor(root, commit, "HEAD"):
        return [
            (
                path,
                f.line,
                f"{said}HEAD does not descend from `{commit}`: a `{FIXED}` names "
                "a commit on this branch",
            )
        ]
    changed_paths = touched(root, commit) or []
    if any(under(p, q) for p in changed_paths for q in f.paths):
        return []
    named = ", ".join(f"`{q}`" for q in f.paths)
    did = ", ".join(f"`{p}`" for p in changed_paths) or "nothing git can list"
    return [
        (
            path,
            f.line,
            f"{said}`{commit}` touches no path its `{FIELDS.LOCATION}` names "
            f"({named}): it changed {did}. A fix that went elsewhere names that "
            f"path on a `{FIELDS.LOCATION}` line of its close block",
        )
    ]


def config_at(root, home):
    """The path of HOME's `config.json` as a line names it: from the top of
    the repository at ROOT, joined with `/`, where it stands in the tree,
    and as it stands on the disk where it does not."""
    path = os.path.join(home, "config.json")
    real, top = os.path.realpath(path), os.path.realpath(root)
    if os.path.commonpath([real, top]) == top:
        return GITCMD.git_path(os.path.relpath(real, top))
    return path


def confirmations(root, item):
    """The `confirms:` lines of the newest verdict block of the work item's
    `inspection.md`, each a `lib/fields.py` field; none where git carries
    no such file or the file holds no verdict block the reader reads. What
    the reader refuses in it is the inspection arm's to name."""
    text = read_record(root, f"{item}/{INSPECTION_FILE}")
    found = INSPECTION_RUNS.read(text).blocks if text else []
    return FIELDS.lines(found[-1], FIELDS.CONFIRMS) if found else []


def records(
    reader, routing, root, item, rel, base, behind=None, notices=None, owed=None
):
    """[(path, line, problem)] for a work item declared through the review
    chain: no record; a record `round_of` cannot read; a finding with no
    close block; a `fixed` naming a commit HEAD does not descend from, where
    the base holds no such close of an earlier part, or one that changed no
    path the finding's or its close's `location:` names or lies under; what
    `channel` names between the rounds, each `fixed` or `rejected` finding
    the next record does not name among it, a `fixed` of the last record
    whose own `location:` names a place in the work item's own records, and
    whose commit touched them alone or whose close the base holds, passing
    as read at HEAD by the inspector; a last record behind HEAD, where a
    commit of one parent after its target, or a merge's resolution
    (`lib/merge_resolution.py`), changed a path outside the work item's
    directory, or the resolution cannot be read. A finding is named by its
    line and its heading. Where the last record is behind HEAD, what
    `follows` answered is appended to BEHIND.

    **An earlier part's rounds stand by the base's record.** Where HEAD does
    not hold the commit of a `fixed` close, or of the last record's
    `target:`, `lib/merged_rounds.py` says whether the record the base
    already holds stands for it. It gives, for such a last record, the
    commit read below in place of its `target:`.

    **A last pass that is small by count is the inspection's.** Each other
    `fixed` finding of the last record, and each commit after its `target:`
    that touches a path outside the work item's records, is judged by
    `lib/small_change.py#read` over the commits after that `target:`. Where
    they are not small by count, each is refused as before in the words of
    `VERIFYING_ROUND`, with the count and the bound or why there is none.
    Where they are, no verifying round is owed, and each such finding is
    owed a `confirms:` line in the newest verdict block of `inspection.md`:
    until it stands, the finding is named at its line in the words of
    `CONFIRMATION_OWED`. A merge whose resolution changed a path outside
    the work item's directory, or cannot be read, owes a verifying round
    whatever the count, and then no finding of the last record is owed a
    `confirms:` line. A `confirms:` line of that block that names no
    finding of the last record reading `fixed <commit>` is refused at its
    line. Those two go to OWED where it is given, since the inspector writes
    them after the gate's run, and to the problems otherwise. The reading
    runs only where a finding or a commit is judged by it, and each member
    of the key it did not read goes to NOTICES at the config."""
    found = round_records(routing, root, item)
    if not found:
        return [
            (
                rel,
                0,
                f"declares `{routing.CHAIN}` and {item}/{routing.ROUNDS_DIR}/ "
                "holds no `round-N.md`",
            )
        ]
    problems, rounds = [], []
    earlier = MERGED_ROUNDS.Earlier(
        git,
        root,
        base,
        lambda text, path: round_of(reader, text, path, routing.round_number(path)),
    )

    def closed_on_base(path, f):
        return (
            f.verdict[0] == FIXED
            and not is_ancestor(root, f.verdict[1], "HEAD")
            and earlier.closes(path, f)
        )

    for path in found:
        text = read_record(root, path)
        number = routing.round_number(path)
        read, errors = round_of(reader, text, path, number)
        rounds.append(read)
        problems.extend(with_releases(root, item, text, FIELDS.ROUND_RECORD, errors))
        for f in read.findings:
            if not closed_on_base(path, f):
                problems.extend(verdict_problems(root, path, f))
    last = rounds[-1]

    def in_records(f):
        return located_in_records(item, f) and (
            closed_on_base(last.path, f) or records_only(root, item, f.verdict[1])
        )

    judged = [f for f in last.findings if f.verdict[0] == FIXED and not in_records(f)]
    # The commit the commits after the last round are read from.
    since = last.target
    if since is not None and not is_ancestor(root, since, "HEAD"):
        since = earlier.since(last.path, since) or since
    # A record naming no commit it reviewed was refused by `round_read`.
    found = None if since is None else follows(root, since, base, item)
    tail, small = None, None
    if since is not None and (judged or (found and found[0] == "after")):
        small = sibling.load(SMALL_CHANGE_READER)
        home = OPTIN.home_at(root, OPTIN.git_common_dir(root))
        tail = small.read(git, root, home, item, since, base)
        if notices is not None and tail.notices:
            at = config_at(root, home)
            notices.extend((at, 0, said) for said in tail.notices)
    held = tail is not None and tail.small
    if held and found is not None and found[0] == "after":
        # The tail of one-parent commits is small by count, which owes no
        # round, and a merge after them whose resolution wrote a path still
        # owes one whatever the count (`follows`).
        found = follows(root, since, base, item, merges_only=True)
    count = "" if tail is None or held else small.said(tail)
    if found is not None and found[0] in ("merge", "unreadable"):
        # The merge owes the verifying round whatever the count, so no
        # `fixed` finding of the last record is the inspector's to confirm.
        held = False
    problems.extend(channel(rounds, lambda f: in_records(f) or held, count))
    if found is not None and not (held and found[0] == "after"):
        problems.append(
            (
                last.path,
                0,
                follows_reason(found, f"the last round's `{FIELDS.TARGET}`")
                + (
                    f"; {VERIFYING_ROUND}; {count}"
                    if found[0] == "after"
                    else f"; {VERIFYING_ROUND}"
                    if found[0] in ("merge", "unreadable")
                    else ""
                ),
            )
        )
        if behind is not None:
            behind.append(found)
    inspector = problems if owed is None else owed
    fixed = {f.number for f in last.findings if f.verdict[0] == FIXED}
    confirmed = set()
    for said in confirmations(root, item):
        named = (int(said.match["round"]), int(said.match["finding"]))
        confirmed.add(named)
        if named[0] == last.number and named[1] in fixed:
            continue
        inspector.append(
            (
                f"{item}/{INSPECTION_FILE}",
                said.line,
                f"`{FIELDS.CONFIRMS} {said.value}` names no finding of the last "
                f"round record, {last.path}, that reads `{FIELDS.VERDICT} "
                f"{FIXED} <commit>`: a `{FIELDS.CONFIRMS}` line names a close "
                "the inspector read in place of a verifying round",
            )
        )
    for f in judged if held else []:
        if (last.number, f.number) not in confirmed:
            inspector.append(
                (
                    last.path,
                    f.line,
                    f"{f.heading} {DASH} reads `{FIELDS.VERDICT} "
                    f"{' '.join(x for x in f.verdict if x)}` in the last record, "
                    "and the commits after it are small by count, so no "
                    f"verifying round is owed: {CONFIRMATION_OWED}, a "
                    f"`{FIELDS.CONFIRMS} round-{last.number}#{f.number}` line in "
                    f"the newest verdict block of `{INSPECTION_FILE}`",
                )
            )
    return problems


# The parity arm at the pull request. Under a routing declaration
# answering the review chain, each round record carries the comparison on the
# `original:` line of its round block, which these read.
NO_ORIGINAL = (
    f"no `{FIELDS.ORIGINAL}` line in the round block: `{{config}}` declares a "
    "migration and this pull request changes a path outside the document "
    f"roots, so each round record's round block carries `{FIELDS.ORIGINAL} "
    "{sha}`, the migration config's baseline, written by the proofer once it "
    "compared the round's target with the original through `legacy-parity`"
)
OTHER_ORIGINAL = (
    f"`{FIELDS.ORIGINAL} {{said}}` names a commit other than the migration "
    "config's `Baseline commit`, {sha}: the line names the commit this round "
    "compared against, and a comparison against another original proves "
    "nothing"
)
NO_BASELINE = (
    "{why}: the migration config names the baseline every round record's "
    f"`{FIELDS.ORIGINAL}` line is compared with"
)


def parity_readers():
    """`(config, gate)`: `lib/config.py` and `lib/gate.py`. `gate.py`
    imports nothing, so the order does not matter. Raises what
    `lib/sibling.py#load` raises."""
    config = sibling.load("lib/config.py")
    gate = sibling.load("lib/gate.py")
    return config, gate


NO_INSPECTION_ORIGINAL = (
    f"no `{FIELDS.ORIGINAL}` line in the newest verdict block: `{{config}}` "
    "declares a migration, this work "
    "item answers `straight to the PR`, and this pull request changes a path "
    "outside the document roots, so no round record compares it and the "
    f"inspector's inspection carries `{FIELDS.ORIGINAL} {{sha}}`, the migration "
    "config's baseline, written once it compared the audited commit with the "
    "original through `legacy-parity`"
)


def original_of(reader, text, rel, sha, config, missing=NO_ORIGINAL):
    """[(rel, line, problem)] for the `original:` line of a round record's
    round block, held against SHA, the `Baseline commit` of the migration
    config at CONFIG: a round block with no such line, said as MISSING at
    its opener, and one naming a commit that is not a prefix of SHA and of
    which SHA is not a prefix, at its line. An inspection's line is
    `inspection_original`'s. A record holding a line `lib/fields.py`
    refuses, an `original:` line in a finding block, a second one or one
    spelt otherwise among them, or holding no round block, is the records
    arm's refusal, and none is added here."""
    block = round_read(reader, text, rel).round
    if block is None or FIELDS.read(text or "", FIELDS.ROUND_RECORD).refusals:
        return []
    said = block.fields.get(FIELDS.ORIGINAL)
    if said is None:
        return [(rel, block.line, missing.format(config=config, sha=sha))]
    commit = said.match["commit"]
    if commit.startswith(sha) or sha.startswith(commit):
        return []
    return [(rel, said.line, OTHER_ORIGINAL.format(said=commit, sha=sha))]


def inspection_original(text, rel, sha, config):
    """[(rel, line, problem)] for the `original:` line of the newest verdict
    block of the inspection TEXT at REL, held against SHA, the `Baseline
    commit` of the migration config at CONFIG: a newest block with no such
    line, at its opener, and one naming a commit that is not a prefix of SHA
    and of which SHA is not a prefix, at its line. An earlier block's line
    stands for no later run. An inspection the reader
    refuses, or one holding no verdict block, is the inspection arm's
    refusal, and none is added here."""
    found = INSPECTION_RUNS.read(text)
    if found.refusals or not found.blocks:
        return []
    newest = found.blocks[-1]
    said = newest.fields.get(FIELDS.ORIGINAL)
    if said is None:
        return [
            (rel, newest.line, NO_INSPECTION_ORIGINAL.format(config=config, sha=sha))
        ]
    commit = said.match["commit"]
    if commit.startswith(sha) or sha.startswith(commit):
        return []
    return [(rel, said.line, OTHER_ORIGINAL.format(said=commit, sha=sha))]


def originals_of(reader, routing, root, home, paths, items, direct=()):
    """[(path, line, problem)] for the round records of ITEMS, each declared
    through the review chain, and the `inspection.md` of DIRECT, each
    declared `straight to the PR`, where git carries the migration config at
    HEAD under HOME, the root's name there (`root_name`), and PATHS, this
    pull request's, reach outside the document roots, `docs/` and HOME;
    `lib/gate.py#touches_code` decides that, and paths git could not list
    reach outside them. An inspection git does not carry is `inspection`'s
    refusal, and none is added here; an inspection's line is its newest
    verdict block's (`inspection_original`). A config whose `Baseline commit`
    names no SHA is one refusal naming it. None where `lib/` would not
    load, said on stderr."""
    config = f"{home}/{routing.optin.PARITY_CONFIG}"
    text = read_record(root, config)
    if text is None or not (items or direct):
        return []
    try:
        reads, gate = parity_readers()
    except (OSError, SyntaxError, ImportError, SystemExit) as exc:
        print(
            f"chain-check: the parity readers would not load ({exc})", file=sys.stderr
        )
        return None
    if not gate.touches_code(paths, home):
        return []
    sha, why = reads.baseline_commit(text)
    if sha is None:
        return [(config, 0, NO_BASELINE.format(why=why))]
    found = []
    for item in items:
        for rel in round_records(routing, root, item):
            found.extend(original_of(reader, read_record(root, rel), rel, sha, config))
    for item in direct:
        rel = f"{item}/{INSPECTION_FILE}"
        said = read_record(root, rel)
        if said is not None:
            found.extend(inspection_original(said, rel, sha, config))
    return found


# A gate record with no run block of the broad gate: one of the older shape,
# its run written outside any block, one nobody wrote a run into, or one whose
# every block names another check of the inspector module on a `check:` line.
NO_RUN_BLOCK = (
    "no run block of the broad gate: a passed run of the broad gate stands in "
    "an `aicd` block holding `run: <tree> against <base commit>` and no "
    "`check:` line, which Owlery's daemon appends below the text already there"
)


def read_of(text, kinds):
    """`lib/fields.py#Read` of the record TEXT holding KINDS: an inspection
    run by run (`lib/inspection_runs.py`), and any other record whole."""
    if kinds is FIELDS.INSPECTION:
        return INSPECTION_RUNS.read(text)
    return FIELDS.read(text, kinds)


def blocks_of(rel, text, kinds, notices=None):
    """`(blocks, problems)` of the record REL holding KINDS, read through
    `read_of`: every block, and each line it refuses as
    `(rel, line, why)`. Each fence it names as not read goes to NOTICES."""
    found = read_of(text, kinds)
    if notices is not None:
        notices.extend((rel, line, why) for line, why in found.notices)
    return found.blocks, [(rel, line, why) for line, why in found.refusals]


def since_run(root, sha, item, pathspecs, config, base):
    """None where no path of the broad gate's input differs between the
    tree of the commit `sha`, which the newest gate run names, and HEAD's;
    else `("moved", sha, path)` for the first such path, in git's order. The
    input is the paths git selects by PATHSPECS (`lib/config.py#gate_input`)
    that are no closing record (`closing_since`, BASE being the check's
    baseline), or, where PATHSPECS is None, every path outside `item/`, as
    `follows` reads None; and CONFIG, the records root's
    `config.json`, which holds the gate's command and the declaration,
    whatever they select. It reads the tree a merge of the base after the
    run left, which `follows` walks no commit of, so an inspection that
    `since_cleared` keeps across such a merge stands on a tree the broad
    gate passed at its input, as Owlery's daemon's `chain/step.ts#gateHolds`
    compares the two trees."""
    selected = () if pathspecs is None else ("--", *pathspecs)
    differ = nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", sha, "HEAD", *selected))
    closing = closing_since(root, item, sha, base, differ)
    for path in differ:
        if path not in closing and (pathspecs is not None or not under(path, item)):
            return ("moved", sha, path)
    if nul_paths(git(root, "diff", "--name-only", "-z", sha, "HEAD", "--", f":(top,literal){config}")):
        return ("moved", sha, config)
    return None


# What a reader says of a declaration of the broad gate's input it did not
# read, after `the broad gate's input was not read: `, as Owlery's daemon
# says it (`chain/says.ts#withGateInput`).
GATE_INPUT_UNREAD = "{why}, so it is every path outside the work item's directory"
GATE_INPUT_REFUSED = (
    "git refuses a pathspec of `{entry}` of `{key}`"
)


def gate_input_read(root, home, item, notices=None):
    """`(pathspecs, declared, unread)` for the broad gate's input the
    records root HOME's `config.json` names for ITEM as HEAD holds it, or
    the working tree under `--worktree` (`lib/config.py#gate_input`):
    DECLARED is True where the entry was read and git takes each of its
    pathspecs, and UNREAD is why a declaration was not read, or None where
    it was read or none stands. git is asked of each list once, with `git
    diff --quiet HEAD HEAD`. Where the entry does not read or git refuses a
    pathspec, the input is every path outside ITEM, and the sentence that
    says so goes to NOTICES. Where git refuses that input too, as a git that
    takes no list of exclusions alone would (frame Q1 (b)), every walk would
    name no path and pass every run, so PATHSPECS is None: the change is
    read with no pathspec and ITEM is left out by its path, as the gate arm
    read it before `Check inputs`."""
    config = sibling.load("lib/config.py")
    rel = f"{home}/{config.CONFIG}"
    specs, unread = config.gate_input(read_record(root, rel), item)
    declared = unread is None and specs != config.default_gate_input(item)
    if declared and git(root, "diff", "--quiet", "HEAD", "HEAD", "--", *specs) is None:
        unread = GATE_INPUT_REFUSED.format(
            entry=config.GATE_INPUT_KEY, key=config.CHECK_INPUTS_KEY
        )
        specs, declared = config.default_gate_input(item), False
    if not declared and git(root, "diff", "--quiet", "HEAD", "HEAD", "--", *specs) is None:
        specs = None
    if unread is not None and notices is not None:
        notices.append(
            (
                rel,
                0,
                "the broad gate's input was not read: "
                + GATE_INPUT_UNREAD.format(why=unread),
            )
        )
    return specs, declared, unread


def broad_gate(reader, root, item, base, home, notices=None, behind=None):
    """[(path, line, problem)] for the work item's `trail/gate.md`: absent,
    a line `lib/fields.py` refuses, no run block of the broad gate, or a
    newest run, the last block with no `check:` line, behind HEAD: a commit
    of the branch's own after it touches a path of the broad gate's input
    that is no closing record (`follows`),
    or the tree of its commit differs from HEAD's at such a path or at the
    records root's `config.json` (`since_run`). The input is what `Check
    inputs` of HOME's `config.json` names (`gate_input_read`), and every
    path outside the work item's records where it names none or one that
    does not read, which the refusal tells apart. A fence named
    as not read, and a declaration of the input that does not read, go to
    NOTICES, and what `follows` or `since_run` answered of a run behind HEAD
    to BEHIND."""
    rel = f"{item}/{BROAD_GATE_FILE}"
    text = read_record(root, rel)
    if text is None:
        return [
            (
                rel,
                0,
                "git carries no gate record: once the review rounds settle, "
                "Owlery's daemon runs the repository's broad gate on the "
                "branch's head and commits this record where the run passes",
            )
        ]
    blocks, problems = blocks_of(rel, text, FIELDS.GATE, notices)
    if problems:
        return with_releases(root, item, text, FIELDS.GATE, problems)
    # A block that names a check on a `check:` line is a run of another check
    # of the inspector module, which reads no module here (issue #768).
    runs = [block for block in blocks if FIELDS.CHECK not in block.fields]
    if not runs:
        return [(rel, 0, NO_RUN_BLOCK)]
    sha = runs[-1].fields[FIELDS.RUN].match["commit"]
    specs, declared, unread = gate_input_read(root, home, item, notices)
    config = f"{home}/config.json"
    if declared:
        beyond = f"a path of the broad gate's input, which `Check inputs` of `{config}` names"
    else:
        beyond = (
            "outside the work item's records, the broad gate's input where "
            f"`Check inputs` of `{config}` "
            + ("names none" if unread is None else "does not read")
        )
    found = follows(root, sha, base, item, specs)
    if found is None:
        found = since_run(root, sha, item, specs, config, base)
        if found is None:
            return []
        if found[2] == config:
            beyond = "which holds the broad gate's command and its input, `Check inputs`"
        said = (
            f"the newest gate run is behind HEAD: `{found[2]}` changed after the "
            f"commit it names, `{sha[:7]}`, {beyond}"
        )
    else:
        said = follows_reason(found, "the newest gate run", beyond)
    if behind is not None:
        behind.append(found)
    return [(rel, 0, said)]


# The check a repository names as the one that runs its suite, `Test runner` of
# the records root's `config.json`, read as the base holds it
# (`lib/config.py#test_runner`), so a branch cannot free itself of the gate
# record. This check does not read how the named check ended: Owlery's merge
# of a work item's pull request at a cleared head does, and the base's rules
# on GitHub do where they require it.
RUNNER_NAMED = (
    "`{key}` of `{config}` at `{baseline}` names `{name}` as the check that "
    "runs the repository's suite, so this check asks for no gate record "
    f"`{BROAD_GATE_FILE}`, and it does not read how `{{name}}` ended"
)
RUNNER_UNREAD = (
    "the check that runs the repository's suite does not read: {why}, in "
    "`{config}` at `{baseline}`, so this check asks for the gate record "
    f"`{BROAD_GATE_FILE}`"
)


def runner_at(root, home, baseline):
    """`(name, notice)` for the check HOME's `config.json` names under `Test
    runner` as the commit BASELINE names holds it, never as HEAD or the
    working tree does: NAME is None where it names none, where its value does
    not read and where git gives no such file, and each of the three leaves
    the gate record owed. NOTICE is `(config, 0, sentence)` where a check is
    named or the value does not read, and None otherwise."""
    config = sibling.load("lib/config.py")
    rel = f"{home}/{config.CONFIG}"
    name, unread = config.test_runner(git(root, "show", f"{baseline}:{rel}"))
    if unread is not None:
        return None, (rel, 0, RUNNER_UNREAD.format(why=unread, config=rel, baseline=baseline))
    if name is None:
        return None, None
    said = RUNNER_NAMED.format(key=config.RUNNER_KEY, config=rel, baseline=baseline, name=name)
    return name, (rel, 0, said)


# An inspection with no verdict block: one of the older shape, its verdict
# written outside any block, or one the inspector never filled.
NO_VERDICT_BLOCK = (
    "no verdict block: the inspector's verdict stands in an `aicd` block holding "
    "`target: <sha> against <base>`, the `original:` line where one is owed "
    "and `Verdict:`, which the inspector's stage of Owlery's daemon appends "
    "below the text already there once the broad gate's newest run holds at "
    "the branch's head"
)
# A verdict block whose inspector is one of its builders: the daemon writes
# no such block, and one written by hand or by another tool clears nothing.
INSPECTOR_BUILT = (
    "`{line}` names a session that the block's `{built}` line names too: "
    "the session that inspects a work item built none of it, so this verdict "
    "block clears nothing"
)


def inspection(reader, root, item, base, notices=None, behind=None):
    """[(path, line, problem)] for the work item's `inspection.md`: absent, a
    line the reader refuses (`lib/inspection_runs.py`), a block nobody closed,
    one inside a comment and a newer section that holds no verdict that reads
    among them, no verdict block, or a newest block, the
    last, naming a commit HEAD does not hold, or one after which a path the
    pull request still changes against BASE, the check's baseline, moved at
    HEAD outside the closing records where a commit of the branch's own or a
    merge's resolution changed it, or on the base outside the work item's
    records, or one the base never moved that HEAD took back, or one whose
    inspected change a later commit or resolution took back to the base's
    content, outside the closing records, or one after which the base gained
    work that HEAD took back, or one that a merge whose resolution cannot be
    read followed (`since_cleared`), a verdict other than `cleared`, or
    as its inspector one of the sessions its `built-by:` line names. A fence
    named as not read goes to NOTICES, and what `since_cleared` answered of
    a newest block that does not hold to BEHIND."""
    rel = f"{item}/{INSPECTION_FILE}"
    text = read_record(root, rel)
    if text is None:
        return [
            (
                rel,
                0,
                "git carries no inspection file: the inspector's stage of Owlery's "
                "daemon writes it once the broad gate's newest run holds at "
                "the branch's head",
            )
        ]
    verdicts, problems = blocks_of(rel, text, FIELDS.INSPECTION, notices)
    if problems:
        return with_releases(root, item, text, FIELDS.INSPECTION, problems)
    if not verdicts:
        return [(rel, 0, NO_VERDICT_BLOCK)]
    newest = verdicts[-1]
    target = newest.fields[FIELDS.TARGET].match
    sha = target["commit"]
    cleared = FIELDS.verdict_word(newest) == FIELDS.CLEARED
    found = since_cleared(root, sha, item, base, target["base"])
    if found is not None:
        problems.append((rel, 0, since_cleared_reason(found, cleared)))
        if behind is not None:
            behind.append(found)
    said = newest.fields[FIELDS.INSPECTION_VERDICT]
    if not cleared:
        line = f"{FIELDS.INSPECTION_VERDICT} {said.value}"
        problems.append(
            (
                rel,
                said.line,
                f"the inspector's verdict reads `{line}`: a ready pull request needs "
                f"`{FIELDS.CLEARED}`. Where the reason of a `withheld` verdict "
                "names something to fix, fix it and start the chain again, in "
                "the pane's session or by Owlery's daemon. The question of an "
                "`undecided` verdict is decided by the pane's session or by "
                "Owlery's orchestrator agent, or answered by the person. The chain "
                "then runs each check it owes and the inspector's stage on the "
                "new head, and each appends its block",
            )
        )
    inspector = newest.fields.get(FIELDS.INSPECTED_BY)
    if inspector and inspector.value in FIELDS.builders(newest):
        line = f"{FIELDS.INSPECTED_BY} {inspector.value}"
        said = INSPECTOR_BUILT.format(line=line, built=FIELDS.BUILT_BY)
        problems.append((rel, inspector.line, said))
    return problems


# The list of the inspector modules a repository accepts, `Accepted
# inspectors` of the records root's `config.json`, read as the work item's
# base holds it (`lib/config.py#accepted_inspectors`). A branch's own change
# to the list is followed once it merges, so a branch cannot accept the
# module that inspects it.
NO_NAMED_MODULE = "no named module"
ACCEPTED_UNREAD = (
    "the repository's list of accepted inspectors does not read: {why}, in "
    "`{config}` at `{baseline}`. A list that does not read is refused and "
    "never read as absent, so no verdict block clears until the base's list "
    "reads"
)
NOT_ACCEPTED = (
    "`{line}` names an inspector module that `{key}` of `{config}` at "
    "`{baseline}` leaves out, so this verdict block clears nothing. The base "
    "accepts {names}"
)
NAMES_NONE = (
    "the verdict block names no inspector module on an `{line}` line, and "
    "`{key}` of `{config}` at `{baseline}` names the modules the repository "
    "accepts, so this verdict block clears nothing. The base accepts {names}"
)


def accepted_list(root, home, baseline):
    """`(names, unread, config)`: `lib/config.py#accepted_inspectors` over
    HOME's `config.json` as the commit BASELINE names holds it, never as
    HEAD or the working tree does, and that file's path as a line names it.
    A BASELINE that holds no such file holds no list."""
    config = sibling.load("lib/config.py")
    rel = f"{home}/{config.CONFIG}"
    names, unread = config.accepted_inspectors(git(root, "show", f"{baseline}:{rel}"))
    return names, unread, rel


def accepted_unread(listed, baseline):
    """`(config, 0, sentence)` for LISTED, `accepted_list`'s answer read at
    BASELINE, where its list does not read; None where it reads or none
    stands."""
    _names, unread, config = listed
    if unread is None:
        return None
    return (config, 0, ACCEPTED_UNREAD.format(why=unread, config=config, baseline=baseline))


def module_judged(rel, block, listed, baseline):
    """`(module, problem)` for BLOCK, the newest verdict block of the
    `inspection.md` at REL, against LISTED, `accepted_list`'s answer read at
    BASELINE: `(None, None)` where no list stands or the list names the
    block's module, and otherwise the module the list leaves out, or
    `NO_NAMED_MODULE` for a block with no `inspector:` line, with the
    problem at that line, or at the block's first where it holds none. A
    list that does not read is `accepted_unread`'s."""
    names, _unread, config = listed
    if names is None:
        return None, None
    key = sibling.load("lib/config.py").ACCEPTED_KEY
    accepts = ", ".join(f"`{name}`" for name in names) if names else "no module"
    field = block.fields.get(FIELDS.INSPECTOR)
    if field is None:
        said = NAMES_NONE.format(
            line=FIELDS.INSPECTOR, key=key, config=config, baseline=baseline, names=accepts
        )
        return NO_NAMED_MODULE, (rel, block.line, said)
    if field.value in names:
        return None, None
    said = NOT_ACCEPTED.format(
        line=f"{FIELDS.INSPECTOR} {field.value}",
        key=key,
        config=config,
        baseline=baseline,
        names=accepts,
    )
    return field.value, (rel, field.line, said)


# The pull request's body, read from the event payload. The body arm reads its
# inspection section alone, the lines between two marker lines, which Owlery's
# daemon writes as a copy of the newest verdict block of the work item's
# `inspection.md`, and neither the back of the inspection, which the daemon
# writes between markers of its own below the inspection section, nor the
# lines the person writes. The count of `lib/shots.py` reads every line of the
# body for the screenshots' links, and nothing else of it.
SECTION_OPEN = "<" + "!-- owlery:inspection -->"
SECTION_CLOSE = "<" + "!-- /owlery:inspection -->"


def marker_of(line):
    """`SECTION_OPEN` or `SECTION_CLOSE` where LINE is that marker once the
    spaces and tabs at its ends are taken off, and None otherwise. No other
    character is taken off: the check and Owlery's daemon
    (`github.ts#markerOf`) hold this one rule, since the white space Python's
    `str.strip` and JavaScript's `trim` take off differ. LINE is a line of a
    text split at GFM's line endings."""
    bare = line.strip(" \t")
    return bare if bare in (SECTION_OPEN, SECTION_CLOSE) else None


SECTION_IS = (
    f"the inspection section, between `{SECTION_OPEN}` and `{SECTION_CLOSE}`, is the "
    f"newest verdict block of the work item's `{INSPECTION_FILE}` at the head "
    "commit, which Owlery's daemon copies there line for line"
)
BODY_LINE = "the pull request's body, line {line}: {why}; " + SECTION_IS
# A body that is a text is read by the count of `lib/shots.py`, so the notice
# names its inspection section alone as not read.
BODY_UNREAD = (
    "not read: an inspection section in the pull request's body, since {why}, so "
    f"none is compared with `{INSPECTION_FILE}`, whose newest verdict block "
    "Owlery's daemon copies there"
)
# Where there is no body to read, the count of `lib/shots.py` reads none either.
BODY_ABSENT = (
    "not read: the pull request's body, since {why}, so no inspection section of it "
    f"is compared with `{INSPECTION_FILE}`, whose newest verdict block Owlery's "
    "daemon copies there, and no screenshot's link of it is counted"
)
BODY_WORKTREE = (
    "the check reads the working tree (--worktree), and CI reads the body against HEAD"
)
NO_SECTION = (
    f"it holds no `{SECTION_OPEN}` line and no `{SECTION_CLOSE}` line"
)
SECTION_TWICE = "it holds {count} `{marker}` lines, and a body holds one inspection section"
SECTION_UNCLOSED = f"it holds no `{SECTION_CLOSE}` line after a `{SECTION_OPEN}` line"
NO_JUDGED = "no declaration of this pull request reads"
SECTION_NO_BLOCK = "the inspection section holds no verdict block"
SECTION_SECOND_BLOCK = "the inspection section holds a second verdict block"
SECTION_DIFFERS = (
    "the section's verdict block holds {got} where the newest verdict block of "
    "`{rel}` at the head commit holds {want}"
)
SECTION_NO_RECORD = (
    "the section's verdict block copies none, since no judged work item's "
    f"`{INSPECTION_FILE}` holds a verdict block that reads at the head commit"
)


def newest_verdict(root, item):
    """`(rel, block, lines)` of the newest verdict block of the work item's
    `inspection.md` at HEAD, the last, read run by run: the
    record's path, the block, and its lines from its opening fence to its
    closing fence as the record holds them. None where git carries no such
    file, where the reader refuses a line of it, or where it holds no verdict
    block, each of which the inspection arm refuses."""
    rel = f"{item}/{INSPECTION_FILE}"
    text = read_record(root, rel)
    if text is None:
        return None
    found = INSPECTION_RUNS.read(text)
    if found.refusals or not found.blocks:
        return None
    block = found.blocks[-1]
    return rel, block, BLOCKS.gfm_lines(text)[block.line - 1 : block.end]


NOT_THE_FORM = (
    f"not a line of the file's form: {FIRST_PART.FORM}. Take the line out of "
    f"`{PR_BODY_FILE}`, and out of the pull request's body where it stands there "
    "too; a commit of that file alone keeps the inspection"
)
NO_PREFIX_ROW = (
    f"holds no row under `{FIRST_PART.JUDGMENTS}` whose "
    f"`{FIRST_PART.JUDGMENT_CELL}` cell opens with `{FIRST_PART.PREFIX_OPEN}`: "
    "write the row that says why the pull request's title takes its prefix, and "
    "have the branch inspected again, since the plan is part of what was inspected"
)
OPEN_ROW = (
    f"row {{number}} of `{MEMO_FILE}` is open beside this `Closes`: {{item}} "
    "(who answers: {answerer}). Whether it keeps the issue open is a judgment, "
    "and the check refuses nothing for it"
)
NO_OPEN_ROW = (
    f"no open row of `{MEMO_FILE}`, the broad gate's own aside, stands beside this "
    "`Part of`. Whether something else keeps the issue open is a judgment, and "
    "the check refuses nothing for it"
)
MEMO_UNREAD = (
    f"not read: `{MEMO_FILE}`{{where}}, so an open row of it beside this "
    "`{beside}` may be missing here: {why}"
)


def first_part(root, item, routing):
    """`(problems, notices)`, each `[(path, line, why)]`, of the work item's
    `pr.md` and of what stands beside it, ROUTING being the text of its
    `routing.md`; both empty where git carries no `pr.md`, where no verdict
    block reads, which the inspection arm refuses, and where the newest holds
    a `rules:` line, since that work item ran under Owlery's daemon and its
    `pr.md` is a person's own."""
    rel = f"{item}/{PR_BODY_FILE}"
    text = read_record(root, rel)
    newest = newest_verdict(root, item) if text is not None else None
    if newest is None or FIELDS.RULES in newest[1].fields:
        return [], []
    found = FIRST_PART.outside(text, routing)
    said = f"{NOT_THE_FORM}. {releases(root, item)}" if found else ""
    problems = [(rel, line, said) for line in found]
    plan = read_record(root, f"{item}/{PLAN_FILE}")
    if plan is not None and not FIRST_PART.prefix_row(plan):
        problems.append((f"{item}/{PLAN_FILE}", 0, NO_PREFIX_ROW))
    closes = FIRST_PART.issue_line(text, FIRST_PART.CLOSES)
    part = FIRST_PART.issue_line(text, FIRST_PART.PART_OF)
    memo = read_record(root, f"{item}/{MEMO_FILE}")
    rows, unread = FIRST_PART.open_rows(memo) if memo is not None else ([], [])
    notices = []
    if closes is not None:
        notices += [
            (rel, closes, OPEN_ROW.format(number=number, item=what, answerer=who))
            for number, what, who in rows
        ]
    # What does not read is named once, beside a `Closes` where one stands, and
    # beside a `Part of` alone only where no row that reads supports it.
    if closes is not None or (part is not None and not rows):
        at, beside = (closes, "Closes") if closes is not None else (part, "Part of")
        notices += [
            (
                rel,
                at,
                MEMO_UNREAD.format(
                    where=f" line {line}" if line else "", beside=beside, why=why
                ),
            )
            for line, why in unread
        ]
    if part is not None and not rows and not unread:
        notices.append((rel, part, NO_OPEN_ROW))
    return problems, notices


def _said(block, keys):
    """KEYS of BLOCK as a sentence names them: each `key value` line, or
    `no key line` where the block holds none."""
    words = []
    for key in keys:
        held = FIELDS.lines(block, key)
        words.extend(f"`{key} {field.value}`" for field in held)
        if not held:
            words.append(f"no `{key}` line")
    return words[0] if len(words) == 1 else ", ".join(words[:-1]) + " and " + words[-1]


def _values(block):
    """The values of each key BLOCK holds, in line order: a list of one for a
    key held once, a list of every line for a key held any number of."""
    return {key: [field.value for field in FIELDS.lines(block, key)] for key in block.fields}


def _first_difference(got, want):
    """The index of the first value where the lists GOT and WANT differ, the
    length of the shorter one where one is a prefix of the other."""
    return next((at for at, pair in enumerate(zip(got, want)) if pair[0] != pair[1]), min(len(got), len(want)))


def body(root, items, text, why):
    """`(problems, notices)` of the pull request's body TEXT: its inspection
    section against the newest verdict block of the `inspection.md` of each of
    ITEMS, the judged work item directories, at HEAD. Where TEXT is None the
    body is named as not read for WHY (`BODY_ABSENT`). The inspection section
    alone is named as not read (`BODY_UNREAD`), since the count of
    `lib/shots.py` reads the body, where the body holds no marker line
    (`marker_of`), more than one opening or closing marker, or a closing
    marker that does not follow its opening one, and where it is judged with
    no work item. The
    lines between the markers are read through `lib/fields.py` with the
    grammar of an inspection, and refused, naming the body's line: a line the
    reader refuses, a section with no verdict block or with a second, and a
    block whose keys and values, each `confirms:` line in its order, are those
    of no item's newest verdict block, named at its first line that differs,
    or at its opening fence where that line is missing. A refusal stands on
    the work item's directory where ITEMS holds one, and on the pull request
    where it holds several. The arm reads neither the verdict's word nor the
    inspector against the builders: the inspection arm reads both on the
    record. The notice of a TEXT that is
    None also says that no screenshot's link is counted (`lib/shots.py`)."""
    if text is None:
        return [], [("", 0, BODY_ABSENT.format(why=why))]
    lines = BLOCKS.gfm_lines(text)
    opens = [i for i, line in enumerate(lines) if marker_of(line) == SECTION_OPEN]
    closes = [i for i, line in enumerate(lines) if marker_of(line) == SECTION_CLOSE]
    where = items[0] if len(items) == 1 else ""
    said = None
    if not opens and not closes:
        said = NO_SECTION
    elif len(opens) > 1 or len(closes) > 1:
        marker, found = (SECTION_OPEN, opens) if len(opens) > 1 else (SECTION_CLOSE, closes)
        said = SECTION_TWICE.format(count=len(found), marker=marker)
    elif not opens or not closes or closes[0] < opens[0]:
        said = SECTION_UNCLOSED
    elif not items:
        said = NO_JUDGED
    if said is not None:
        return [], [(where, 0, BODY_UNREAD.format(why=said))]
    # The section's line N is the body's line `first + N`, each 1-based.
    first = opens[0] + 1
    found = FIELDS.read("\n".join(lines[first : closes[0]]), FIELDS.INSPECTION)
    notices = [
        (where, 0, f"the pull request's body, line {first + line}: {why}")
        for line, why in found.notices
    ]
    refused = [(first + line, why) for line, why in found.refusals]
    if not refused and not found.blocks:
        refused = [(first, SECTION_NO_BLOCK)]
    if not refused and len(found.blocks) > 1:
        refused = [(first + found.blocks[1].line, SECTION_SECOND_BLOCK)]
    if refused:
        return [(where, 0, BODY_LINE.format(line=n, why=w)) for n, w in refused], notices
    block = found.blocks[0]
    values = _values(block)
    newest = [v for v in (newest_verdict(root, item) for item in items) if v]
    for _rel, record, _lines in newest:
        if values == _values(record):
            return [], notices
    if not newest:
        line, why = first + block.line, SECTION_NO_RECORD
    else:
        rel, record = newest[0][0], newest[0][1]
        keys = [k for k in record.kind.keys if k in block.fields or k in record.fields]
        keys = [k for k in keys if _values(block).get(k) != _values(record).get(k)]
        present = [
            held[at].line
            for k in keys
            for held in [FIELDS.lines(block, k)]
            for at in [_first_difference(_values(block).get(k, []), _values(record).get(k, []))]
            if at < len(held)
        ]
        line = first + (present[0] if present else block.line)
        why = SECTION_DIFFERS.format(
            got=_said(block, keys), rel=rel, want=_said(record, keys)
        )
    return [(where, 0, BODY_LINE.format(line=line, why=why))], notices


def local_root(root, routing):
    """The local-mode root of `root`, or "" where the root is shared or absent."""
    optin = routing.optin
    common = optin.git_common_dir(root)
    home = optin.home_at(root, common)
    if not home:
        return ""
    shared, _local = optin.home_paths(root, common)
    return "" if os.path.realpath(home) == os.path.realpath(shared) else home


def root_name(routing, root, fork):
    """The root's repository-relative name the check reads the declarations
    under: the name `lib/optin.py#home_name_in` gives for the tree the check
    reads, `agentory`. That
    tree is HEAD, and the working tree under `WORKTREE`, as
    `read_record` reads it.

    Where that tree has no marked root, the name is the one FORK, the
    commit `forked_from` gives, holds, so a pull request that deletes only the marker keeps its
    declarations judged, and one that deletes the root is read under the
    name the root had. Where neither has one, or FORK is None, it is
    `lib/optin.py#HOME`: a committed `agentory/` with no marker is still read
    under that name, and a repository whose root is local has nothing
    committed under any name.

    A pull request that renames the root, the marker under one name at the
    merge base and under the other at HEAD, is read under the new name, and
    a declaration it deletes under the old name without moving it is not
    judged. That is the limit `home_paths` states for a root renamed between
    commits."""
    optin = routing.optin
    name = optin.home_name_in(lambda rel: read_record(root, rel))
    if not name and fork:
        name = optin.home_name_in(lambda rel: git(root, "show", f"{fork}:{rel}"))
    return name or optin.HOME


def tracked_declarations(root, routing, work_items):
    """(path, parsed) for every routing declaration git carries at HEAD
    under WORK_ITEMS, the `/`-joined directory of the work items."""
    out = git(root, "ls-tree", "-r", "-z", "HEAD", "--", f"{work_items}/")
    found = []
    for entry in (out or "").split("\0"):
        meta, _, path = entry.partition("\t")
        parts = meta.split()
        if len(parts) < 3 or parts[0] not in REGULAR:
            continue
        if os.path.basename(path) != routing.FILENAME:
            continue
        parsed = routing.parse(read_record(root, path) or "")
        if parsed:
            found.append((path, parsed))
    return found


def declared_for_this_branch(root, routing, work_items, branch):
    """([the one declaration naming BRANCH], why there is none), read
    under WORK_ITEMS, the `/`-joined directory of the work items.

    BRANCH is the pull request's (`pull_request_branch`), read once by
    `judge` for this and for the hotfix prefix."""
    if not branch:
        return [], (
            "the branch could not be read — a detached HEAD with no "
            "GITHUB_HEAD_REF — so no declaration was matched to one"
        )
    matching = [
        p
        for p, d in tracked_declarations(root, routing, work_items)
        if d["branch"] == branch
    ]
    if len(matching) > 1:
        return [], (
            f"{len(matching)} committed declarations name `{branch}`, which is "
            f"not one answer: {', '.join(sorted(matching))}"
        )
    if not matching:
        home = local_root(root, routing)
        if home:
            return [], (
                f"this repository keeps its root at {home} — local mode, where "
                "nothing under the root is committed. So no routing declaration "
                f"for `{branch}` can be read from what git carries, and the "
                "review-chain check examined nothing. AgenticSeal's `mode shared` moves "
                "the root into the tree and gets the check running."
            )
        return [], (
            "this pull request declared neither way, so the review-chain check "
            f"examined nothing. Nothing git carries under `{work_items}/` "
            f"declares `{branch}`. Add {work_items}/<work-item>/"
            f"{routing.FILENAME} to declare."
        )
    return matching, ""


SETTLE_SAYS = (
    "retired: a settle — the work item's directory stood at the merge base "
    "and is gone whole"
)

# The pull request that moves the root to local mode deletes every
# declaration with the root.
ROOT_LEFT_SAYS = (
    "the tree the check reads has no top-level `{home}` entry, so nothing is "
    "declared: the routing declarations this pull request deletes left the "
    "tree with the root, and the review-chain check judged the commit "
    "trailers and nothing else"
)

# The trailer a session's commit ends with (`docs/checks/the-routing-check.md` *At
# the pull request*), and its one value that names no work item. A commit
# written under the method's name AICD carries `AICD-Routing`, one written
# under its earlier name carries `IADD-Routing`, and one written before
# the rename to IADD carries `Seal-Routing`. No commit can be
# rewritten, so the check reads all three. Each key is spelt as its own
# literal, none taken from the key Owlery writes (`AICD-Routing`), so a change
# of the written key takes no key from the check.
TRAILERS = ("IADD-Routing", "AICD-Routing", "Seal-Routing")
NO_WORK_ITEM = "no work item"
UNDECLARED_TRAILER = (
    "commit {sha} carries `{key}: {item}`, and no routing declaration "
    "this pull request judges names that work item: commit its `routing.md`, "
    "naming this branch, or correct the trailer"
)
LOCAL_TRAILER = (
    "commit {sha} carries `{key}: {item}` in a repository whose root "
    "is local, where no routing declaration is committed for it to name: "
    "printed, not judged"
)
NO_WORK_ITEM_TRAILER = (
    f"commit {{sha}} carries `{{key}}: {NO_WORK_ITEM}`: its session recorded "
    "that the change belongs to no work item, and nothing here checks it "
    "further"
)


def routing_trailers(root, base):
    """`[(commit, key, value)]` for each `AICD-Routing` trailer of this pull
    request's own commits, each `IADD-Routing` trailer a commit written under
    the method's earlier name carries, and each `Seal-Routing` trailer a commit
    written before the rename to IADD carries, oldest first, or None where git
    cannot list them.

    The commits are `base..HEAD` with merges left out, read by git's own
    trailer parser so the key matches as git matches it. A commit someone
    other than its author committed is not judged: a person's cherry-pick or
    rebase of a session's commit, and GitHub's squash or rebase-merge, carry
    a trailer their committer did not write, and a session's own commit is
    committed by its author. The two emails are
    compared as git records them, case-folded, so a session whose committer
    email differs from its author email is not judged either."""
    out = git(
        root,
        "log",
        "--no-merges",
        "--reverse",
        "-z",
        "--format=%H%x1f%ae%x1f%ce%x1f%(trailers:"
        + "".join(f"key={key}," for key in TRAILERS)
        + "separator=%x1e)",
        f"{base}..HEAD",
    )
    if out is None:
        return None
    found = []
    for entry in out.split("\0"):
        parts = entry.strip("\n").split("\x1f")
        if len(parts) != 4:
            continue
        sha, author, committer, values = parts
        if author.strip().lower() != committer.strip().lower():
            continue
        for trailer in values.split("\x1e"):
            key, colon, value = trailer.partition(":")
            if colon and value.strip():
                found.append((sha.strip(), key.strip(), value.strip()))
    return found


def trailer_findings(trailers, judged, local=False):
    """`(problems, notices)` for TRAILERS, each `(commit, key, value)`: a value
    naming a work item that is not among JUDGED, the ids of the declarations
    this pull request judges, is a problem; `no work item` is a notice. Where
    LOCAL, the root is under the common git directory and no declaration is
    ever committed, so a work item's value is a notice too."""
    problems, notices = [], []
    for sha, key, value in trailers:
        if value == NO_WORK_ITEM:
            notices.append(("", 0, NO_WORK_ITEM_TRAILER.format(sha=sha[:8], key=key)))
        elif local:
            notices.append(("", 0, LOCAL_TRAILER.format(sha=sha[:8], key=key, item=value)))
        elif value not in judged:
            problems.append(("", 0, UNDECLARED_TRAILER.format(sha=sha[:8], key=key, item=value)))
    return problems, notices


def commit_of(root, ref):
    """The commit `ref` names in `root`, or None. `resolves` asks it."""
    r = subprocess.run(
        ["git", "-C", root, "rev-parse", "--verify", "--quiet", f"{ref}^{{commit}}"],
        capture_output=True,
        encoding="utf-8",
        errors="replace",
    )
    if r.returncode != 0:
        return None
    return r.stdout.strip() or None


def resolves(root, ref):
    """Whether `ref` names a commit in `root`.

    `main` asks this of its `--baseline` before it reads anything at that
    ref, so a CI checkout too shallow to hold the base branch is exit 2
    rather than a diff read against nothing."""
    return commit_of(root, ref) is not None


def forked_from(root, ref):
    """`(commit, conflicts)`: the commit that holds what `ref` and `HEAD`
    last shared, or None, and the paths at which the commits they share
    conflict.

    It is the state `lib/shared_state.py` reads: the one newest commit both
    hold, or git's own merge of them where there is more than one, as where
    another work item's branch that this one holds a commit of reached the
    base after this one merged the base. Where git makes no merge of them, it
    is the one commit `git merge-base` prints, and what only another shared
    commit holds then reads as this branch's. `changed` reads the pull
    request's paths from it.

    `judge` asks `settled` at this commit, and not at `ref`. The ref it
    passes is the branch the pull request merges into, and that branch
    MOVES: the moment one work item squashes into it, every sibling branch
    cut before that squash has the squashed item's files at the ref and never
    had them at all.

    On a branch checkout the commit is the fork point. In CI, whose
    checkout of a pull request is the head already merged into the base, it is
    the base's tip. Either way a directory present there and absent here was
    removed by THIS branch, and one that arrived on the base after the branch
    was cut is not this branch's business.

    No commit for two states: unrelated histories (exit 1, empty output) and a
    `HEAD` that names no commit (exit 128). A shallow clone whose base ref
    resolves while their common ancestor sits beyond the graft lands in the
    first."""
    shared = SHARED_STATE.read(root, "HEAD", ref)
    if shared.state is not None:
        return shared.state, shared.conflicts
    said = git(root, "merge-base", ref, "HEAD")
    return (said or "").strip() or None, ()


def settled(root, ref, directories):
    """The DIRECTORIES that stood at REF, each a settle where it is gone whole.

    **The one predicate**, which `retired` asks of the commit `forked_from`
    gives, handing it only directories absent on its head side. Its rule
    is `docs/checks/the-fold.md` *The fold, and what tells it from a
    deletion*. A directory is settled when it held a
    file at REF. What its record held there and what the policy root holds
    of its design are not read: the settling session writes each section in
    its own words, and the settle's pull request states each decision for
    review. A directory a pull request empties only in part never reaches
    here, since its caller passes only the directories that are gone."""
    return {d for d in directories if tree_at(root, ref, d)}


def tree_at(root, ref, directory):
    """Repo-relative paths under `directory` at `ref`; the disk when `ref` is
    None. `directory` is `/`-joined, and so is every path returned. At a ref
    the paths come from `-z`, which quotes none, whatever `core.quotePath`
    says."""
    if ref is None:
        top = GITCMD.under_root(root, directory)
        out = []
        for here, dirs, files in os.walk(top):
            dirs.sort()
            for name in sorted(files):
                rel = os.path.relpath(os.path.join(here, name), root)
                out.append(GITCMD.git_path(rel))
        return out
    r = subprocess.run(
        ["git", "-C", root, "ls-tree", "-r", "-z", "--name-only", ref, "--", directory],
        capture_output=True,
        encoding="utf-8",
        errors="replace",
    )
    return [rel for rel in r.stdout.split("\0") if rel] if r.returncode == 0 else []


def retired(reader, root, fork, records):
    """The work item directories of the removed declarations that read as a
    settle: each stood at FORK, the commit `forked_from` gives, and is gone whole, asked of the one
    predicate, `settled`. RECORDS maps each declaration
    to its text at HEAD; a directory the disk still holds is a deletion of
    part of it, and never reaches the predicate."""
    gone = [os.path.dirname(rel) for rel, text in records.items() if text is None]
    gone = [d for d in gone if not os.path.isdir(os.path.join(root, d))]
    return settled(root, fork, gone)


# What `judge` found, which `outcome` reads: whether the check ran, whether
# it judged a work item, the refusals, whether a refusal fails the pull
# request, for each judged work item whose inspection arm refused whether its
# `routing.md` answers `Inspection` with `none`, the newest verdict block of
# each judged work item whose inspection lapsed, the newest verdict block of each
# judged work item as `newest_verdict` gives it, the sentence that says
# why nothing was judged or why the check stopped, and the refusals of the
# count of the screenshots' links (`lib/shots.py`), each also among the
# refusals, whether the base's list of accepted inspectors did not read where
# a newest verdict block was judged, and each module that list leaves out,
# once, in the order the work items were judged, `NO_NAMED_MODULE` for a
# block that names none (`module_judged`), and where the pull request's branch
# is a hotfix branch, the sentence that says so (`hotfix_branch`). An
# inspection lapsed where
# the newest verdict block reads `cleared` and the rounds arm, the gate arm
# or the inspection arm found its record behind HEAD, off it, or naming a
# commit the repository cannot resolve: a fact the arms' comparisons
# answered, and no sentence read back.
Judged = collections.namedtuple(
    "Judged",
    "ran judged problems strict uncleared lapsed verdicts why shots unlisted unaccepted hotfix",
    defaults=(None,),
)


# The repository's hotfix prefix, `Hotfix prefix` of the records root's
# `config.json`, read as the base holds it (`lib/config.py#hotfix_prefix`), so
# a branch cannot make itself a hotfix branch. On a branch whose name starts
# with it, a ready pull request the check would refuse, or would pass as
# declaring no work item, concludes neutral (`outcome`), and the summary opens
# with the sentence `hotfix_branch` gives, then says what another branch would
# get: the refusals listed after it, or the pass as not judged, whose reason
# follows (`summary`).
HOTFIX_WRITTEN = "which `{key}` of `{config}` names at `{baseline}`"
HOTFIX_UNWRITTEN = "the prefix where `{config}` at `{baseline}` names no `{key}`"
HOTFIX_SAYS = (
    "The branch `{branch}` starts with the hotfix prefix `{prefix}`, {source}, "
    "so the check concludes neutral where it would otherwise refuse the pull "
    "request or pass it as not judged."
)
HOTFIX_REFUSED = "Another branch would be refused for what follows."
HOTFIX_NOT_JUDGED = "Another branch would pass it as not judged, for what follows."
HOTFIX_UNREAD = (
    "the repository's hotfix prefix does not read: {why}, in `{config}` at "
    "`{baseline}`, so no branch is a hotfix branch"
)


def pull_request_branch(routing, root):
    """The pull request's branch: `GITHUB_HEAD_REF` in a workflow and the
    checked-out branch elsewhere, "" where neither reads."""
    return os.environ.get("GITHUB_HEAD_REF") or routing.current_branch(root)


def hotfix_branch(root, home, baseline, branch):
    """`(said, notice)` for BRANCH under the hotfix prefix of HOME's
    `config.json` as the commit BASELINE names holds it: SAID is
    `HOTFIX_SAYS` where BRANCH starts with the prefix, character for
    character, and None otherwise; NOTICE is `(config, 0, sentence)` where
    the key does not read, which names no prefix, and None otherwise."""
    config = sibling.load("lib/config.py")
    rel = f"{home}/{config.CONFIG}"
    text = git(root, "show", f"{baseline}:{rel}")
    prefix, unread = config.hotfix_prefix(text)
    if unread is not None:
        return None, (rel, 0, HOTFIX_UNREAD.format(why=unread, config=rel, baseline=baseline))
    if prefix is None or not branch or not branch.startswith(prefix):
        return None, None
    written = text is not None and any(
        key == config.HOTFIX_KEY for key, _value in config.as_the_daemon_parses(text)[0]
    )
    source = (HOTFIX_WRITTEN if written else HOTFIX_UNWRITTEN).format(
        key=config.HOTFIX_KEY, config=rel, baseline=baseline
    )
    return HOTFIX_SAYS.format(branch=branch, prefix=prefix, source=source), None
COULD_NOT_RUN = Judged(
    False,
    False,
    [],
    True,
    [],
    [],
    [],
    "chain_check.py stopped before it judged the records, and the job's log "
    "says why",
    [],
    False,
    [],
)


def judge(args):
    """The arms, run over the pull request ARGS names, with each line they
    find printed. Returns `Judged`."""
    global WORKTREE
    WORKTREE = args.worktree

    reader = SHARED_READER
    try:
        routing = sibling.load(ROUTING)
    except (OSError, SyntaxError, ImportError) as exc:
        print(f"chain-check: the shared reader would not load ({exc})", file=sys.stderr)
        return COULD_NOT_RUN
    root = OPTIN.repo_root(os.path.abspath(args.root))
    if not root:
        print(f"chain-check: {args.root} is not in a git repository", file=sys.stderr)
        return COULD_NOT_RUN
    if not resolves(root, args.baseline):
        print(
            f"chain-check: --baseline {args.baseline} does not resolve in {root}; "
            "a shallow checkout lands here",
            file=sys.stderr,
        )
        return COULD_NOT_RUN
    diff = changed(root, args.baseline)
    if diff is None:
        print(f"chain-check: cannot diff against {args.baseline}", file=sys.stderr)
        return COULD_NOT_RUN
    paths, moved = diff
    fork, _ = forked_from(root, args.baseline)
    home = root_name(routing, root, fork)
    work_items = f"{home}/{routing.optin.WORK_ITEMS}"
    branch = pull_request_branch(routing, root)
    own, why = declared_for_this_branch(root, routing, work_items, branch)
    # A declaration naming this branch is always this pull request's; any
    # other one another pull request's squash carried was judged there.
    declarations, carried = set(own), []
    for rel in changed_routing(paths, moved, work_items):
        by = None if rel in own else carried_by(root, args.baseline, rel)
        if by:
            said = CARRIED_SAYS.format(sha=by[0][:8], subject=by[1])
            carried.append((rel, 0, said))
        else:
            declarations.add(rel)
    declarations = sorted(declarations)
    # Where the tree the check reads has no top-level entry at the root's
    # name, nothing is declared: the pull request moving the root to local
    # mode leaves it so. That tree is HEAD, and the working tree under
    # `--worktree`, where `read_record` and `changed` read the declarations
    # from. An entry is anything at that name, a file or a link as much as a
    # directory, so a root that is not a directory, or one whose marker alone
    # left, keeps the declarations judged. A root that left is named by the
    # merge base (`root_name`), so a project's own `agentory/` at HEAD is not the
    # root that stayed. Where git cannot answer, `git()` is None and
    # the declarations stay judged.
    if WORKTREE:
        gone = not os.path.lexists(os.path.join(root, home))
    else:
        gone = git(root, "ls-tree", "HEAD", "--", home) == ""
    if declarations and gone:
        declarations, why = [], ROOT_LEFT_SAYS.format(home=home)

    state, where = pull_request_state(root)
    unseen = state == "unknown" and not event_payload_present()
    strict = state != "draft" and not unseen
    print(
        f"chain-check: {UNSEEN_SAYS} ({where})"
        if unseen
        else f"chain-check: judged as a {'draft' if state == 'draft' else 'ready'} "
        f"pull request ({where})"
    )
    if WORKTREE:
        print("chain-check: reading the working tree (--worktree); CI reads HEAD")
    for rel, line, message in carried:
        print(CONSOLE.annotate("notice", rel, line, message))
    trailers = routing_trailers(root, args.baseline)
    if trailers is None:
        print(
            f"chain-check: cannot read the commits after {args.baseline}",
            file=sys.stderr,
        )
        return COULD_NOT_RUN
    judged_ids = {os.path.basename(os.path.dirname(rel)) for rel in declarations}
    problems, notices = trailer_findings(
        trailers, judged_ids, local=bool(local_root(root, routing))
    )
    hotfix, unread_prefix = hotfix_branch(root, home, args.baseline, branch)
    if unread_prefix is not None:
        notices.append(unread_prefix)
    kind = "error" if strict else "notice"
    if not declarations:
        print(CONSOLE.annotate("notice", "", 0, why))
        for rel, line, message in notices:
            print(CONSOLE.annotate("notice", rel, line, message))
        for rel, line, message in problems:
            print(CONSOLE.annotate(kind, rel, line, message))
        return Judged(True, False, problems, strict, [], [], [], why, [], False, [], hotfix)

    # A declared work item's commit can write another work item's section
    # without touching its `routing.md`, so the diff's designs are read too.
    judged = {os.path.dirname(rel) for rel in declarations}
    edited = [
        item
        for item in edited_work_items(root, args.baseline, paths, moved, work_items)
        if item not in judged
    ]
    chained, direct = [], []
    # What the rule-changes arm reads of the tree for pins and copies, read
    # once on the first design with operations.
    sources = {}
    texts = {rel: read_record(root, rel) for rel in declarations}
    by_settle = retired(reader, root, fork, texts)
    # The judged work items whose declaration reads, which the body arm
    # chooses its one work item from and whose screenshots the count of
    # `lib/shots.py` reads.
    bodied = []
    # For each work item whose inspection arm refused, whether its route takes
    # no inspection, and the newest verdict block of each work item whose
    # inspection lapsed, which `outcome` tells apart.
    uncleared, lapsed = [], []
    # The base's list of accepted inspectors, read at the first newest verdict
    # block judged and at no other point; whether it did not read, and each
    # module it leaves out, which `outcome` titles first.
    listed, unlisted, unaccepted = None, False, []
    # The base's answer on the check that runs the suite, read at the first
    # work item whose gate record would be judged and at no other point.
    runner = None
    for rel in declarations:
        item = os.path.dirname(rel)
        text = texts[rel]
        if text is None:
            if item in by_settle:
                notices.append((rel, 0, SETTLE_SAYS))
            else:
                problems.append(
                    (
                        rel,
                        0,
                        "git does not carry this file at HEAD: a declaration CI "
                        "cannot open is not a declaration",
                    )
                )
            continue
        declared = routing.parse(text)
        if declared is None:
            problems.append(
                (
                    rel,
                    0,
                    "not a readable declaration: it needs a `Review`, a "
                    "`Destination` and a `Branch` row",
                )
            )
            continue
        bodied.append(item)
        problems.extend(
            (rel, 0, p) for p in frame(reader, routing, root, item, declared)
        )
        found = rule_changes_of(reader, root, [item], notices, sources)
        if found is None:
            return COULD_NOT_RUN
        problems.extend(found)
        # What the arms' comparisons with HEAD refused of this work item.
        behind, closing = [], []
        if declared["review"] == routing.CHAIN:
            # What the inspector answers, which `--inspecting` prints and does
            # not fail, since the inspector writes it after the gate's run.
            owed = []
            problems.extend(
                records(
                    reader, routing, root, item, rel, args.baseline, behind, notices, owed
                )
            )
            if args.inspecting:
                notices.extend((p, n, f"{INSPECTING_SAYS}: {m}") for p, n, m in owed)
            else:
                problems.extend(owed)
            chained.append(item)
        else:
            direct.append(item)
        notices.extend(unread(reader, routing, root, item, item in chained))
        if runner is None:
            runner = runner_at(root, home, args.baseline)
            if runner[1] is not None:
                notices.append(runner[1])
        gate = []
        if runner[0] is None:
            gate = broad_gate(reader, root, item, args.baseline, home, notices, closing)
        inspecting = inspection(reader, root, item, args.baseline, notices, closing)
        judged_block = newest_verdict(root, item)
        if judged_block is not None:
            if listed is None:
                listed = accepted_list(root, home, args.baseline)
                found = accepted_unread(listed, args.baseline)
                if found is not None:
                    inspecting = [found, *inspecting]
                    unlisted = not args.inspecting
            module, found = module_judged(judged_block[0], judged_block[1], listed, args.baseline)
            if found is not None:
                inspecting = [*inspecting, found]
                if not args.inspecting and module not in unaccepted:
                    unaccepted.append(module)
        if args.inspecting:
            notices.extend(
                (p, n, f"{INSPECTING_SAYS}: {m}") for p, n, m in gate + inspecting
            )
        else:
            problems.extend(gate + inspecting)
            if inspecting:
                uncleared.append(declared["inspection"] == routing.NO_INSPECTION)
            behind.extend(closing)
        found, beside = first_part(root, item, text)
        problems.extend(found)
        notices.extend(beside)
        newest = newest_verdict(root, item) if behind else None
        if newest and FIELDS.verdict_word(newest[1]) == FIELDS.CLEARED:
            lapsed.append(newest[1])
    text, said = (None, BODY_WORKTREE) if WORKTREE else pull_request_body()
    found, unread_body = body(root, bodied, text, said)
    notices.extend(unread_body)
    problems.extend(found)
    shots = SHOTS.count(git, root, bodied, text)
    problems.extend(shots)
    found = rule_changes_of(reader, root, edited, notices, sources)
    if found is None:
        return COULD_NOT_RUN
    problems.extend(found)
    found = originals_of(reader, routing, root, home, paths, chained, direct)
    if found is None:
        return COULD_NOT_RUN
    for rel, line, message in found:
        # The inspection's line is the inspector's to write, so `--inspecting`
        # reads it as it reads every other inspection check.
        if args.inspecting and rel.endswith(f"/{INSPECTION_FILE}"):
            notices.append((rel, line, f"{INSPECTING_SAYS}: {message}"))
        else:
            problems.append((rel, line, message))

    for rel, line, message in notices:
        print(CONSOLE.annotate("notice", rel, line, message))
    for rel, line, message in problems:
        print(CONSOLE.annotate(kind, rel, line, message))
    verdicts = [v for v in (newest_verdict(root, item) for item in bodied) if v]
    return Judged(
        True,
        True,
        problems,
        strict,
        uncleared,
        lapsed,
        verdicts,
        "",
        shots,
        unlisted,
        unaccepted,
        hotfix,
    )


# The commit status `--post` sends, and its title for each outcome. A cleared and a
# lapsed inspection have a title that names the Owl Chain, for verdict blocks
# whose `workflow:` line names it, and one that names no workflow. A refusal
# by the base's list of accepted inspectors has a title that names the list
# where it does not read, and each module it leaves out otherwise.
CHECK_NAME = "inspection"
POST = "--post"
SUCCESS, FAILURE, NEUTRAL = "success", "failure", "neutral"
COULD_NOT_RUN_TITLE = "The inspection check could not run"
NOT_JUDGED_TITLE = "Not judged: no work item is declared"
CLEARED_TITLE = "Cleared at {commits}"
OWL_CHAIN_CLEARED_TITLE = "Cleared by the Owl Chain at {commits}"
LAPSED_TITLE = "Inspection lapsed: the branch or its base changed after {commits}"
OWL_CHAIN_LAPSED_TITLE = "Inspection of the Owl Chain lapsed: the branch or its base changed after {commits}"
NOT_CLEARED_TITLE = "Not cleared: no inspection at the head commit"
# The titles of a pull request whose base's list of accepted inspectors does
# not read, and of one whose judged verdict block names a module that list
# leaves out, or names none (`module_judged`). They come first among the
# failures, since inspecting again under the same module never clears.
UNLISTED_TITLE = "Not cleared: the repository's list of accepted inspectors does not read"
UNACCEPTED_TITLE = "Not cleared: inspected by {modules}, which the repository does not accept"
# The title of a pull request that holds no inspection because its work
# item's route takes none (`docs/aicd.md` *A work item's route*): it still
# fails, and only its words name the cause.
ROUTE_NOT_CLEARED_TITLE = "Not cleared: the work item's route takes no inspection"
REFUSED_TITLE = "The records are refused"
# The title of a pull request whose every refusal is the count's of
# `lib/shots.py`: the records hold, and the body lacks a link, so the title
# sends the person to the body and not to the records.
SHOTS_TITLE = "The body lacks a screenshot's link"
DRAFT_TITLE = "Draft: judged when it is ready"
# The titles of a ready pull request on a hotfix branch (`hotfix_branch`) that
# the check would refuse, or pass as declaring no work item: neutral, posted as
# `success` with the title (`STATES`), which a required check lets through and
# Owlery's own merge does not. The second is
# the title where the head holds a cleared inspection and another arm refuses
# the pull request (`head_cleared`).
HOTFIX_TITLE = "Skipped for a hotfix branch: no cleared inspection at the head commit"
HOTFIX_CLEARED_TITLE = "Skipped for a hotfix branch: cleared at the head commit, with other refusals"
HOTFIX_TITLES = (HOTFIX_TITLE, HOTFIX_CLEARED_TITLE)
# GitHub shows a step's summary up to 1 MiB, and the cut stays far below it.
SUMMARY_LIMIT = 60000
# The state of the commit status for each conclusion. A status has no neutral
# state, so a neutral result posts `success`, which a required check lets
# through as it let a neutral check run through, and its title says it judged
# nothing; Owlery reads such a status as neutral by that title.
STATES = {SUCCESS: "success", NEUTRAL: "success", FAILURE: "failure"}
# GitHub keeps a status's description up to 140 characters.
DESCRIPTION_LIMIT = 140
POST_TIMEOUT = 30
NOT_POSTED = f"`{CHECK_NAME}` was not posted: {{why}}"
NOT_SUMMED = "the run's summary of `" + CHECK_NAME + "` was not written: {why}"
POSTED = f"chain-check: posted `{CHECK_NAME}`, {{state}}: {{title}}"
Outcome = collections.namedtuple("Outcome", "exit conclusion title")


def outcome(judged):
    """`Outcome(exit, conclusion, title)` of what `judge` found: the one
    reading of the check's result, whose exit code `main` returns and which
    `post` sends. It is `judged_outcome`'s, except on a hotfix branch
    (`hotfix_branch`), where a ready pull request that outcome fails with
    exit 1, or passes as not judged, concludes `neutral` with exit 0, titled
    `HOTFIX_CLEARED_TITLE` where the head holds a cleared inspection
    (`head_cleared`) and `HOTFIX_TITLE` otherwise. A draft, a check that
    could not run and a pass with cleared commits conclude as on any
    branch."""
    found = judged_outcome(judged)
    if judged.hotfix and judged.strict and (found.exit == 1 or found.title == NOT_JUDGED_TITLE):
        return Outcome(0, NEUTRAL, HOTFIX_CLEARED_TITLE if head_cleared(judged) else HOTFIX_TITLE)
    return found


def head_cleared(judged):
    """Whether the head commit holds a cleared inspection, as the check reads
    it: a judged work item's newest verdict block stands, and the check
    refused no work item's inspection and found none lapsed. A base's list of
    accepted inspectors that does not read, or that leaves out a module a
    verdict block names, refuses that work item's inspection (`judge`), so it
    is among the refused."""
    return bool(judged.verdicts) and not judged.uncleared and not judged.lapsed


def judged_outcome(judged):
    """`Outcome(exit, conclusion, title)` of what `judge` found, on any
    branch. The exit code is 2 where the check could not run, 1 where a
    refusal fails the pull request, and 0 otherwise. A refusal in a draft is
    `neutral`. One in a ready pull request is a `failure`, titled as the
    base's list of accepted inspectors that does not read where it did not
    (`UNLISTED_TITLE`), and otherwise with each module that list leaves out
    where a judged verdict block names one or none (`UNACCEPTED_TITLE`), and
    otherwise with each
    lapsed inspection's cleared commit where an inspection lapsed, and
    otherwise by whether the inspection arm refused, and, where it refused,
    by whether every work item it refused takes no inspection by its route
    (`ROUTE_NOT_CLEARED_TITLE`), and otherwise by whether every refusal is
    the count's of the screenshots' links (`SHOTS_TITLE`). With none the check
    passes, titled with each judged work item's cleared commit, or as not
    judged where it judged none. The title of a cleared and of a lapsed
    inspection names the Owl Chain where every verdict block it names says
    the Owl Chain produced it (`by_owl_chain`)."""
    if not judged.ran:
        return Outcome(2, FAILURE, COULD_NOT_RUN_TITLE)
    if judged.problems and not judged.strict:
        return Outcome(0, NEUTRAL, DRAFT_TITLE)
    if judged.problems and judged.unlisted:
        return Outcome(1, FAILURE, UNLISTED_TITLE)
    if judged.problems and judged.unaccepted:
        return Outcome(1, FAILURE, UNACCEPTED_TITLE.format(modules=", ".join(judged.unaccepted)))
    if judged.problems and judged.lapsed:
        commits = ", ".join(cleared_commits(judged.lapsed))
        title = OWL_CHAIN_LAPSED_TITLE if by_owl_chain(judged.lapsed) else LAPSED_TITLE
        return Outcome(1, FAILURE, title.format(commits=commits))
    if judged.problems and judged.uncleared:
        title = ROUTE_NOT_CLEARED_TITLE if all(judged.uncleared) else NOT_CLEARED_TITLE
        return Outcome(1, FAILURE, title)
    if judged.problems and len(judged.problems) == len(judged.shots):
        return Outcome(1, FAILURE, SHOTS_TITLE)
    if judged.problems:
        return Outcome(1, FAILURE, REFUSED_TITLE)
    blocks = [block for _rel, block, _lines in judged.verdicts]
    cleared = cleared_commits(blocks)
    if not judged.judged or not cleared:
        return Outcome(0, SUCCESS, NOT_JUDGED_TITLE)
    title = OWL_CHAIN_CLEARED_TITLE if by_owl_chain(blocks) else CLEARED_TITLE
    return Outcome(0, SUCCESS, title.format(commits=", ".join(cleared)))


# The name of the Owl Chain's workflow, as a verdict block's `workflow:` line
# names it (`apps/desktop/src/shared/protocol-workflow-draft.ts#OWL_CHAIN`).
OWL_CHAIN = "owl-chain"


def by_owl_chain(blocks):
    """Whether the Owl Chain produced each verdict block of BLOCKS: the block's
    `workflow:` line names it. No title is read from another line."""
    return all(
        FIELDS.WORKFLOW in block.fields
        and block.fields[FIELDS.WORKFLOW].value == OWL_CHAIN
        for block in blocks
    )


def cleared_commits(blocks):
    """The commit each verdict block of BLOCKS targets, each distinct one by
    its first seven characters, in the order they come, as a title names
    them."""
    seen = []
    for block in blocks:
        commit = block.fields[FIELDS.TARGET].match["commit"]
        if commit[:7] not in seen:
            seen.append(commit[:7])
    return seen


def plain(path, line, message):
    """A line the check printed, as `lib/console.py#annotate` prints it
    outside CI."""
    return f"{path}:{line}  {message}" if path else message


def summary(judged, result):
    """The run's summary for RESULT, `outcome`'s: the newest
    verdict block of each judged work item as its record holds it, then each
    line the check refused, cut at `SUMMARY_LIMIT` characters. Where it
    holds neither, the sentence that says why nothing was judged. Where
    RESULT is the hotfix branch's, the sentence `hotfix_branch` gives opens
    it, with what another branch would get: refused where the check refused
    something, and passed as not judged where it refused nothing."""
    lines = []
    for rel, _block, held in judged.verdicts:
        lines += [f"The newest verdict block of `{rel}` at the head commit:", "", *held, ""]
    if judged.problems:
        lines += ["What the check refuses:", ""]
        lines += [f"- {plain(path, line, said)}" for path, line, said in judged.problems]
    text = "\n".join(lines).strip() or judged.why
    if result.title in HOTFIX_TITLES:
        tail = HOTFIX_REFUSED if judged.problems else HOTFIX_NOT_JUDGED
        text = f"{judged.hotfix} {tail}\n\n{text}"
    return text[:SUMMARY_LIMIT]


def head_commit():
    """`(sha, None)`: the `pull_request.head.sha` of the event payload, the
    commit the check is posted on; or `(None, why)`."""
    path = os.environ.get("GITHUB_EVENT_PATH")
    if not path or not os.path.exists(path):
        return None, f"there is {NO_PAYLOAD}"
    try:
        with open(path, encoding="utf-8") as f:
            event = json.load(f)
    except (OSError, ValueError) as exc:
        return None, f"the event payload would not read ({exc})"
    pr = event.get("pull_request") if isinstance(event, dict) else None
    head = pr.get("head") if isinstance(pr, dict) else None
    sha = head.get("sha") if isinstance(head, dict) else None
    if not isinstance(sha, str) or not re.fullmatch(r"[0-9a-f]{40}", sha):
        return None, "the event payload names no `pull_request.head.sha`"
    return sha, None


def write_summary(result, judged, environ=None):
    """Appends RESULT's `summary` to the file `GITHUB_STEP_SUMMARY` names,
    the run's step summary, which the status's link opens. Returns None where
    it wrote it or the variable is unset, and the sentence of a notice where
    the file would not take it."""
    environ = os.environ if environ is None else environ
    path = environ.get("GITHUB_STEP_SUMMARY")
    if not path:
        return None
    try:
        with open(path, "a", encoding="utf-8") as f:
            f.write(summary(judged, result) + "\n")
    except OSError as exc:
        return NOT_SUMMED.format(why=exc.strerror or exc)
    return None


def post(result, judged, environ=None, opener=None):
    """Sends RESULT as the commit status `inspection` on the payload's head
    commit: one `POST` to
    `<GITHUB_API_URL>/repos/<GITHUB_REPOSITORY>/statuses/<sha>` with the
    token of `GITHUB_TOKEN`, its state `STATES` gives for the conclusion, its
    description the title cut at `DESCRIPTION_LIMIT` characters, and its link
    the workflow run where `GITHUB_SERVER_URL` and `GITHUB_RUN_ID` name it. A
    status stands under no workflow run, so a run that a later event of the
    pull request cancels hides no verdict (#1640). Returns None where GitHub took it, and the sentence of a notice where
    nothing was sent or GitHub refused it. The exit code is the check's
    either way."""
    environ = os.environ if environ is None else environ
    opener = urllib.request.urlopen if opener is None else opener
    token = environ.get("GITHUB_TOKEN")
    if not token:
        return NOT_POSTED.format(why="the environment holds no `GITHUB_TOKEN`")
    repository = environ.get("GITHUB_REPOSITORY")
    if not repository:
        return NOT_POSTED.format(why="the environment holds no `GITHUB_REPOSITORY`")
    sha, why = head_commit()
    if sha is None:
        return NOT_POSTED.format(why=why)
    api = (environ.get("GITHUB_API_URL") or "https://api.github.com").rstrip("/")
    sent = {
        "context": CHECK_NAME,
        "state": STATES[result.conclusion],
        "description": result.title[:DESCRIPTION_LIMIT],
    }
    server, run_id = environ.get("GITHUB_SERVER_URL"), environ.get("GITHUB_RUN_ID")
    if server and run_id:
        sent["target_url"] = f"{server.rstrip('/')}/{repository}/actions/runs/{run_id}"
    request = urllib.request.Request(
        f"{api}/repos/{repository}/statuses/{sha}",
        data=json.dumps(sent).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "owlery-inspection-check",
        },
    )
    try:
        with opener(request, timeout=POST_TIMEOUT) as answer:
            answer.read()
    except urllib.error.HTTPError as exc:
        return NOT_POSTED.format(why=f"GitHub answered {exc.code} {exc.reason}")
    except (urllib.error.URLError, OSError, ValueError) as exc:
        said = getattr(exc, "reason", exc)
        return NOT_POSTED.format(why=f"the request to {api} failed ({said})")
    return None


def main(argv=None):
    """The check. Returns the exit code `outcome` gives, and with `--post`
    writes the outcome's summary to the run's step summary and sends the
    outcome as the commit status `inspection`."""
    ap = argparse.ArgumentParser(
        prog="chain-check",
        description="At the pull request: the declared parties left the records "
        "they owe, and the records agree with HEAD.",
    )
    ap.add_argument("--baseline", metavar="REF", required=True)
    ap.add_argument("--root", default=".")
    ap.add_argument("--worktree", action="store_true")
    ap.add_argument(INSPECTING, action="store_true")
    ap.add_argument(POST, action="store_true")
    args = ap.parse_args(argv)
    judged = judge(args)
    result = outcome(judged)
    if result.title in HOTFIX_TITLES:
        print(CONSOLE.annotate("notice", "", 0, judged.hotfix))
    if args.post:
        if args.worktree:
            said = NOT_POSTED.format(
                why="--worktree reads the working tree, and CI posts the check from HEAD"
            )
        elif args.inspecting:
            said = NOT_POSTED.format(
                why=f"{INSPECTING} runs before the inspector writes `{INSPECTION_FILE}`"
            )
        else:
            unwritten = write_summary(result, judged)
            if unwritten is not None:
                print(CONSOLE.annotate("notice", "", 0, unwritten))
            said = post(result, judged)
        if said is None:
            print(POSTED.format(state=STATES[result.conclusion], title=result.title))
        else:
            print(CONSOLE.annotate("notice", "", 0, said))
    return result.exit


if __name__ == "__main__":
    sys.exit(main())
