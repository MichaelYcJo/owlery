# Review round 1: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

```aicd
target: 19be85177 against origin/release/next
```

`<scratch>` below is this round's scratch directory, `<scratch>/clone` a clone at the target, `<scratch>/old` the check of the base at 94d1aa6d4, and `<scratch>/judged` a clone that holds the heads of merged pull requests.

## Findings

### 1. A cleared pull request of AgenticSeal 0.51 or 0.52 is refused for a prefix row its plan holds, and the mend costs a new inspection

```aicd
severity: must
kind: unforeseen defect
location: `pr-check/lib/first_part.py:61`, `pr-check/skills/code-review/scripts/chain_check.py:156`, `pr-check/README.md:16`, `apps/desktop/test/pr-check-first-part.test.ts:14`
evidence: executed `python3 <scratch>/test_tmp_real.py` and `python3 <scratch>/test_tmp_seven.py`; `git ls-tree v0.52.0 lib/body_quotes.py` and `git show v0.53.0:lib/body_quotes.py` in the plugin's repository; `git grep -n -F -e 'title takes:' -- .`
```

Why it matters: the row those releases led a session to write opens `Which prefix the pull request's title takes, and which issues it closes:`. The check asks for a colon straight after `takes`, so it says that the plan holds no such row while a person reads the row in the plan. `frame/plan.md` is no closing record. Adding the row in the check's spelling lapses the cleared inspection, so the person pays for a second one over a comma.

The base's check and this one judged the real heads and bodies of 113 merged pull requests. The base passes all of them. This one refuses #924, #1013, #1027, #1049, #1077, #1149 and #1161 for the row, under releases 0.51.0 to 0.52.0, and each of the seven plans holds the row in the words above. `frame/plan.md` *Alternatives considered* chose the exact spelling because "the plugin's own command refuses that plan before a body is composed, so no record it lets through is refused". That holds from release 0.53.0: 0.52.0 has no `lib/body_quotes.py`, and no command of it reads the row.

With the opening below, all seven plans read and each plan the exact spelling takes still does. The colon stands in the refusal, the README, the docstring of the arm and the case's constant too, which the last command above listed. The search is on the fact's words and so a sample. The fix also owes a row of the case with the older words, the acceptance row P3, and the ground of that `chosen` row.

```python
# pr-check/lib/first_part.py. No colon: releases of the plugin before 0.53.0
# wrote the row as `…title takes, and which issues it closes:`, and no command
# of theirs held it to one spelling.
PREFIX_OPEN = "Which prefix the pull request's title takes"
```

```aicd
verdict: fixed 49c8c863d
answer: `PREFIX_OPEN` has no colon, so the row is known by the words it opens with and what follows is the row's own; the refusal, the README, the arm's docstring, P3 and the ground of the `chosen` row say the same. P3's case holds a row in the older words and was red against the round's target. The seven pull requests the round names pass. `git grep 'title takes:'` still prints this record, where the words are the finding's, and the prefix row of `frame/plan.md`, whose colon is the row's own.
```

### 2. A heading inside a fence of operations ends the section, and every operation after it is dropped with no refusal and no notice

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/skills/settle/scripts/rule_changes.py:178`, `apps/desktop/test/pr-check-rule-changes.test.ts`
evidence: executed `python3 <scratch>/test_tmp_rc.py` and `python3 <scratch>/test_tmp_whole.py`
```

Why it matters: a framer that groups the operations of one fence under headings, one for each document, writes a section this check calls whole after it read the first group alone. The base refused the section at its fence. Now a broken operation after the heading passes, no line is printed, and the first to meet it is the settler after the merge.

`without_fences` takes the fence's two lines out, and a line `## docs/aicd.md` that was text inside the fence becomes a heading of the design. `parse` ends the section there. With `- add` before the heading and `- ad`, which is no operation, after it, the reader gives one operation, no error and nothing unread. Through the whole check, on the head of #1992 with that section in its design, the base's check refuses the design and this one says nothing of it. A heading of level 3 in the same place is refused.

The fix leaves such a fence in place, and the section is then refused at the fence's line, as the base did. `<scratch>/fix` holds it, and the probe's sections read as intended there. This round did not run the suite's cases over it. F6 then owes a clause that a fence with a heading of level 1 or 2 in it is not taken, and the case a row for it.

```python
                and item.match(
                    next((s for s in lines[first + 1 : last] if s.strip()), "")
                )
                # A heading in the fence would end the section once the fence
                # is off, and hide each operation after it.
                and not any(
                    r.heading_level(s) in (1, 2) for s in lines[first + 1 : last]
                )
```

```aicd
verdict: fixed e008a10ee
answer: The paste-ready clause is not taken: `parse` now reads where the section ends with the fences in place, and `without_fences` works on the section's own lines, so a heading inside a fence of any level is a line of the section, refused at its line. Nothing the replaced lines handled is dropped: each fence form of F6, a fence in a fence and a value that goes on below its fence stay in the comparison case, an unclosed fence and a second section in F4's. F6, the form and the docstring say so. The new case was red against the round's target.
```

### 3. A real operation whose opening line is wrong now passes as "holds no operation"

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/skills/settle/scripts/rule_changes.py:279`, `agentory/threads/1798157581-the-check-names-a-line-or-a-record-it-cannot-read/changelog.md:6`, `apps/desktop/test/pr-check-rule-changes.test.ts`
evidence: executed `python3 <scratch>/test_tmp_rc.py` and `python3 <scratch>/test_tmp_whole.py`
```

Why it matters: a rule change that somebody wrote is no longer held to its form, and the pull request merges on a green check whose log alone says so. The settler's definition speaks of a section with no operation only as a table or as a sentence that no rule changes, so nothing tells it to take this text as an operation. The changelog tells the reader the opposite: "An operation that is written wrong … still fails it."

Each of these, with its `file:`, `section:`, `from:` and `to:` lines below, was refused by the base and now passes as not read: `- change docs/architecture.md`, `* change`, `-  change` with two spaces, `- change` indented by two, and operations in a fence that stands under a list item. The frame's ground for passing a section with no operation is that another tool writes a table or a sentence there. Neither holds a line that opens with a field's name, so that line tells the two apart exactly.

With the fix each of the five is refused at its first line, and the plugin's table, its sentence and an empty section pass as before. It stands in `<scratch>/fix`, and this round did not run the suite's cases over it. F3, the form's sentence "One line that opens an operation, a `- ` and one word, makes the section this form's" and the parser's docstring then owe the second mark, a line that names a field.

```python
# A line that names a field of an operation. A section that holds one and no
# line that opens an operation holds an operation whose opening is wrong.
FIELD_LINE = re.compile(r"\s*(?:file|section|from|to):(?:\s|$)")

# in `parse`, the last condition of the section that holds no operation:
        and not any(
            g.ITEM_RE.match(lines[n]) or FIELD_LINE.match(lines[n]) for n in section
        )
```

```aicd
verdict: fixed e008a10ee
answer: One rule in place of the paste-ready list: a section is not read, and refused for nothing, only where no line of it, in a fence or out of one, opens as an operation does (a list marker and an operation's word, or `- ` and a word alone) or with a field's name. Any other section is held to the form whole. A table, a sentence and an empty section stay as framed. The case holds the round's five shapes and four more, among them a misspelt operation with no field below it, which a mark on the field's name alone would lose; it was red against the target, and each part of the rule is red under a mutant. Each design in the history of `release/next` reads as it did at the target. F3, the form, the README, the docstring and the changelog agree.
```

### 4. An attribution Claude Code writes in a remote session is refused as no line of the form

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/lib/first_part.py:50`, `apps/desktop/test/pr-check-first-part.test.ts`
evidence: executed `gh search prs '"claude.ai/code/session"' --match body --limit 6 --json url,body`; `python3 <scratch>/test_tmp_rc.py`
```

Why it matters: the plugin's form asks for "the attribution line" and gives no spelling, because the harness hands the session the line. The check takes two spellings, `🤖 Generated with ` and `Co-Authored-By: `. A person whose session was given another one follows the form and gets a pull request that fails, with a refusal that lists "the attribution line" among the lines the form takes.

Public pull requests that the search returned end with these lines, each of which the check refuses: `_Generated by [Claude Code](https://claude.ai/code)_`; a line `https://claude.ai/code/session_…` of its own, below the `🤖` line in one of them; and `Claude-Session: https://claude.ai/code/session_…` below `Co-Authored-By:`. `Co-authored-by: `, the spelling git and GitHub write, is refused too. The mend costs no inspection, since `pr.md` is a closing record, so this is no `must`. The list below is a sample of what the harness writes.

H2, P2 and the case's rows of the attribution owe the same spellings, and the refusal should name them, so that a person sees which line is meant.

```python
ATTRIBUTION = re.compile(
    "\U0001f916 Generated with .*"
    r"|_?Generated by \[Claude Code\]\(.*"
    r"|(?i:co-authored-by): .*"
    r"|(?:Claude-Session: )?https://claude\.ai/code/session_\S+"
)
# in `outside`, in place of `line.startswith(ATTRIBUTIONS)`:
            or ATTRIBUTION.fullmatch(line.rstrip())
```

```aicd
verdict: fixed 11e00e4e4
answer: Built in 7a16e7321 and 24ac4e4d6, and rewritten without a new name in 11e00e4e4. An attribution is a kind: a line that credits what wrote the text and says no more, which is `Generated with` or `Generated by` and a link or a capitalised name, a trailer `<Key>-<Key>: ` and a link or a name with its address, or a link alone, with signs or emphasis round it or none. Each spelling the round found passes, and a sentence that opens or ends like one is refused. Both cases were red against the target, and each mutant of the pattern is red. H2 and the refusal name the kind.
```

### 5. The refusals of the first part and of an unknown line do not say what the person does next, and the one for a missing row points at the wrong place

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/lib/writer.py:51`, `pr-check/skills/code-review/scripts/chain_check.py:2771`, `apps/desktop/test/pr-check-writer.test.ts:72`
evidence: executed `python3 <scratch>/test_tmp_real.py`; `git grep -n -F 'what learns it' -- .`
```

Why it matters: these sentences are all a person has at a red check.

- **The missing prefix row** ends "Where AgenticSeal 0.69.2 wrote the line, `pr-check/` of Owlery's repository is what learns it." No line was written: one is missing, and nothing in `pr-check/` mends that. The person has to write the row and take a new inspection, and the sentence says neither.
- **A line outside the form of `pr.md`** lists what a line may be and does not say to take the line out, nor that the inspection stands when they do. The body holds a copy of the line, which the check does not name either.
- **An unknown line of the plugin** names a folder of Owlery's repository. A person of a connected repository changes nothing there. What mends it for them is a newer Owlery in their inspection workflow, as the sentence on a newer Owlery already says.

The case at `pr-check-writer.test.ts` and its two rows further down pin the old words of the last one.

```python
# pr-check/lib/writer.py
PLUGIN_SAYS = (
    " Where {plugin} wrote a line this check does not know, a later release of "
    "Owlery reads it, and the repository's inspection workflow moves to that "
    "release."
)

# pr-check/skills/code-review/scripts/chain_check.py
NOT_THE_FORM = (
    f"not a line of the file's form: {FIRST_PART.FORM}. Take the line out of "
    f"`{PR_BODY_FILE}` and out of the pull request's body; the inspection stands"
)
NO_PREFIX_ROW = (
    f"holds no row under `{FIRST_PART.JUDGMENTS}` whose "
    f"`{FIRST_PART.JUDGMENT_CELL}` cell opens with `{FIRST_PART.PREFIX_OPEN}`: "
    "write the row that says why the pull request's title takes its prefix, and "
    "inspect the branch again, since the plan is part of what was inspected"
)
# in `first_part`, NO_PREFIX_ROW is appended after the releases are, and so
# carries none; V5 and P3's case owe the change.
```

```aicd
verdict: fixed e5de48530
answer: The refusal of a line of `pr.md` says to take it out there and in the body, and that a commit of that file alone keeps the inspection. The missing row's says to write it and to have the branch inspected again, and names no release. The refusal of the plugin's unknown line says that the workflow moves to a release of Owlery that reads it; it does not promise that a later release does, as the paste-ready words did. V1, V5, P1, P3 and the cases in both test files agree. The search on the old words still prints the records of phases 1 and 2, which quote what their own commits printed, and this record.
```

## Confirmations

What matched: the change does what the issues ask. For #735 the policy decides which copy judges, and a refusal of an unknown key names both releases. For #1994 the section the issue quotes reads as `- nothing`, and `frame/plan.md` says why an operation that is itself wrong stays with the check. For #703 a sentence in `pr.md` is refused at its line, and open rows beside a `Closes` are named. The daemon writes and saves no `pr.md`.

What matched: what worked before still works in 106 of the 113 merged pull requests judged with their real bodies, settles, version moves, releases into `main` and hand-written ones among them, or is refused for a paragraph of the session's own, which #703 asks for. Finding 1 holds the other seven. CRLF line ends read as LF does in the design and in `pr.md`.

What matched: the tests protect the seams the diff touches. The phase records name a break of each: the three calls of `with_releases`, the design's operations, the arm's refusals and notices, and the file `scripts/records-check.mjs` takes. This round read them as claims and ran no second break. Findings 1 to 4 each name an input no case holds.

What matched: the two editions of `docs/aicd.md` and of `docs/architecture.md` say one thing, and the four items of `## Rule changes` stand in them.

The loose spot of the form costs a person nothing they lose. Any text of `routing.md` passes as a line of `pr.md`, a word such as `Merge` or a table's delimiter row among them. What gets through is text the inspector read, or a rule drawn across the body.

The late refusal of a missing prefix row costs little under release 0.53.0 and later: `agentic pr-body --records` refuses the plan before the gate and the inspector start. Under an earlier release nothing does, which finding 1 answers for the rows those releases wrote.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file that grew past its guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. So neither leaves a line to judge.

Of the choices left to the build, the refusals of a repeated and of a missing key carry the releases, a fence that never closes is refused at its own line, and `scripts/records-check.mjs` names one file by a sparse pattern. Each serves its reader.

## Nits

| What differs | Location |
|---|---|
| The sentence that the daemon is not to name what the check will refuse says that "the broad gate already runs the check before the inspection". That is so in this repository, whose `scripts/gate.mjs` runs the records check. A connected repository's broad gate is a command of its own, and there the check is first met at the pull request | `agentory/threads/1798157581-the-check-names-a-line-or-a-record-it-cannot-read/frame/design.md` *What the daemon could do beyond the issue* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck | the branch's head | the broad run |
| Whether a settler's session reads a released table, or operations in a fence, as the two texts tell it to | `apps/desktop/role-bundle/agents/settler.md` | the settle of a release that holds such designs, as row 1 of `gaps.md` says |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_real.py`: for 113 merged pull requests of this repository, the base's check and the target's at the head of each, against the first parent of its squash, with its real body | 79 pass under both. 34 pass under the base's and are refused by the target's: 27 for paragraphs in `pr.md`, under releases 0.61.1 to 0.67.0, and 7 for the prefix row, under 0.51.0 to 0.52.0 |
| `python3 <scratch>/test_tmp_seven.py`: the seven plans through `prefix_row`, as it stands and with the opening of finding 1 | none reads as it stands, and all seven read with the opening |
| `python3 <scratch>/test_tmp_history.py`: `outside` and `prefix_row` over each `pr.md` in the history of `release/next` | under 0.69.2 no line is refused and each plan holds the row |
| `python3 <scratch>/test_tmp_rc.py`: 17 sections through `parse`, and 16 lines through `outside` | the sections of findings 2 and 3 and the lines of finding 4 behave as those findings say |
| `python3 <scratch>/test_tmp_rc2.py`: the same sections with the fixes of findings 2 and 3 in place | each section of the two findings is refused, and a fence of one operation with CRLF ends still reads |
| `python3 <scratch>/test_tmp_whole.py`: the whole check of the base and of the target on the head of #1992, its design's section replaced by one of finding 2 and one of finding 3 | the base's refuses both at the design's line. The target's prints nothing for the first, and a notice for the second |
| `node scripts/records-check.mjs origin/release/next` | exit 1, for the round, the gate record and the inspection this branch does not hold yet, and for nothing else |
