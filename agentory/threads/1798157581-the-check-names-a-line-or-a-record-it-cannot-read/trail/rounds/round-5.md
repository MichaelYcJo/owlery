# Review round 5: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

```aicd
target: 6a9f592e7, fixes 1f9b5e829..6a9f592e7
```

`<scratch>` below is this round's scratch directory, and `<scratch>/clone` a clone at the target.

## Findings

None.

## Confirmations

Round 4 closed no finding, so no `confirms:` line is owed. The range answers the two reasons `inspection.md` withheld for, and both hold as mended.

**1. A `Part of` is read against the open rows of `gaps.md` (#703).** `pr-check/skills/code-review/scripts/chain_check.py#first_part` was called over a `pr.md` with a `Part of`, a `Closes`, both on two lines, both on one line and neither, each beside ten states of the memo. No state refuses anything. What a person reads at the first `Part of` line:

| `gaps.md` | `Part of` alone | Beside a `Closes` |
|---|---|---|
| is not there, holds no open row, or holds the broad run's row alone | one notice that no open row stands beside this `Part of` | the same notice, at the `Part of` line |
| holds another open row that reads | nothing, since the row supports it | the row's notice at the `Closes` line, as before |
| is of an older form, is empty, or holds a row that does not read, with no open row that reads | one notice that the memo was not read, which names this `Part of` | the same notice once, at the `Closes` line, which names the `Closes` |
| holds an open row that reads and one that does not | nothing, since a row supports it | both, at the `Closes` line |

The check says "no open row" only where it read the whole memo or none stands. Where part of the memo does not read, it says that a row may be missing. For a work item with no `gaps.md` the sentence is true, though it does not say that the file is missing. A `Closes` alone and a `pr.md` with no line of issues read as they did before the range.

Over the 209 states of a work item with a `pr.md` that the heads fetched in round 1 hold, 42 with a `Part of`, 24 now give the notice that an older memo was not read, and none gives the notice of no open row. The new notice therefore comes with no crowd of false ones from this repository's history.

**2. A section with no operation is not refused for holding none, and two things are refused in any section.** `pr-check/skills/settle/scripts/rule_changes.py#parse` was called over 22 sections. A table, a sentence, an empty section, and a table below a heading of level 3 are named and not refused. The same heading is refused where the section holds `- nothing`. A line that begins with `<!--`, indented or not, and a fence that never closes are refused with an operation and without one.

**Sentences left on an old fact: none found.** Each statement of the two facts was read against those runs:

- `apps/desktop/role-bundle/docs/forms/the-rule-changes.md`, `apps/desktop/role-bundle/agents/proofer.md`, `apps/desktop/role-bundle/agents/settler.md`, `apps/desktop/role-bundle/skills/code-review/SKILL.md` and `apps/desktop/role-bundle/templates/records/sdd-design.md`;
- `pr-check/README.md`, `pr-check/lib/first_part.py`, and the docstrings, comments and messages of `chain_check.py` and `rule_changes.py`;
- `docs/aicd.md` and `docs/aicd.ko.md`, which say the same, and the four operations of `## Rule changes` in `frame/design.md`, whose text stands word for word in the documents they name;
- *Scope* item 3, F1 to F4, P4 and H2 of `frame/design.md`; *Alternatives considered*, *Phases* and *Operational impact* of `frame/plan.md`; `frame/questions.md`; `gaps.md`; `changelog.md`;
- the names, comments and pinned texts of the four test files the range changes.

The search was on words, "refused for nothing", "refuses nothing", "holds no operation", "holding none", "open row" and "`Part of`" among them, and so is a sample of the spellings.

One wording was weighed and is no finding. The form and `pr-check/README.md` say "a line that opens an HTML comment", and the check refuses a line that begins with `<!--`. A comment that opens after other words on its line is not refused. The bundle's `apps/desktop/role-bundle/skills/implement/SKILL.md` and `pr-check/lib/lines.py` use the same words for the same refusal, and the form uses "opens with" for how a line begins, so the sentence is not on an old fact and reads as the code does. Should either text be edited again, "a line that begins with `<!--`" leaves no second reading.

Round 4's nit on *Operational impact* is mended: the sentence agrees with the step of `.github/workflows/owlery-inspection.yml` that clones the version's tag, or `release/next` where no such tag stands.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file that grew past its guide, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. The gate's last run stands at a commit before the range, which changes code. This round read the changed cases and ran none | the branch's head | the broad run |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_n.py`, which calls `chain_check.py#first_part` over 50 pairs of a `pr.md` and a memo, and `rule_changes.py#parse` over 12 sections | the table above; no pair is refused |
| `python3 <scratch>/test_tmp_all.py` and two inline calls, `rule_changes.py#parse` over 10 more sections | a comment that opens after other words, and one inside a fence round no operation, are not refused |
| `python3 <scratch>/test_tmp_hist.py`, `first_part` over each distinct work item with a `pr.md` at the fetched heads | 209 read, no crash |
| `node scripts/documents-check.mjs` | exit 0 |
