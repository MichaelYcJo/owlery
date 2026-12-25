# Review round 2: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

```aicd
target: 49f5d15b1, fixes 19be85177..49f5d15b1
```

`<scratch>` below is this round's scratch directory, `<scratch>/clone` a clone at the target, and `<scratch>/fix` a copy of it that holds the fixes of findings 1, 2 and 4.

## Findings

### 1. A section that says in a sentence of its own that nothing changes is refused as a broken operation

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/skills/settle/scripts/rule_changes.py:268`, `pr-check/skills/settle/scripts/rule_changes.py:272`, `apps/desktop/test/pr-check-rule-changes.test.ts`
evidence: executed `python3 <scratch>/test_tmp_p.py`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is `parse`. F1 and F2 pass a section that says no rule changes, and the fix counts `nothing` and `why:` among the words that open an operation. So `- Nothing changes.`, `- nothing — the work moves a file.`, `- Nothing: the repository holds no policy root.` and `Why: the work changes no rule.` are refused with "a line outside an item". Each passed at round 1's target. `Nothing changes.` with no list marker, `- No rule changes.` and `* None.` still pass, so the answer turns on a dash. The person meets the refusal on a cleared pull request, and mending the design costs another inspection, which is what #1994 reported.

The rule exists so that no operation is lost, and a line that says nothing changes loses none. With the fix below the four pass as not read. `- nothing` alone, in its one spelling or with something wrong below it, is still held to the form, since `ITEM_RE` finds it. F3, the form's sentence on the operation's word, and the docstring then owe that `nothing` counts only where it stands alone on its line.

```python
    # `nothing` and `why:` are left out: a sentence that opens with either
    # loses no operation, and `- nothing` alone is an item already.
    kinds = "|".join(GRAMMAR)
    # and in the second line of `opens`, `|{g.WHY}` goes
```

```aicd
verdict: fixed 378ed34b9
answer: The paste-ready clause is not taken, since it keeps a guess at what a sentence meant. The rule is now what the script reads exactly: a section is held to the form where one of its lines is `- add`, `- change`, `- remove` or `- nothing` alone, or opens with `file:`, `section:`, `from:` or `to:`. Any other section is named, with its first line quoted, and refused for nothing, so the round's four sentences pass, and `- none` with or without a `why:` below it. Given up: `- none` alone is no longer refused as an unknown operation, and neither is `- replace` or another word alone with no field below it. Still refused though it may be prose: a line that opens with `to:` or another field's name in small letters. The case was red against the round's target, and each part of the rule is red under a mutant (6 of 6). F1, F3, F5, the ground of the `chosen` row, the form, the settler's definition, the README, the docstrings and the changelog agree. The answer to finding 3 of round 1 describes the rule this replaces.
```

### 2. An operation whose word stands in bold or in backticks still passes as "holds no operation"

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/skills/settle/scripts/rule_changes.py:271`, `agentory/threads/1798157581-the-check-names-a-line-or-a-record-it-cannot-read/changelog.md:6`, `apps/desktop/test/pr-check-rule-changes.test.ts`
evidence: executed `python3 <scratch>/test_tmp_p.py` and `python3 <scratch>/test_tmp_p2.py`
reopens: round-1#3
recurs: round-1#3
```

Why it matters: the close covers the shapes round 1 named and leaves the commonest way to write such a line in Markdown. The unit is `parse` again. `- **change** docs/a.md` and `` - `change` docs/a.md `` pass with a notice, though the form now says that "an operation that is misspelt is refused and not lost" and the changelog that it "still fails". The form itself writes the words in backticks in its prose, so a role copies them so.

The fix below takes emphasis and backticks round the word and round a field's name. It stands in `<scratch>/fix` with finding 1's, where both lines are refused and the sections that say nothing pass. This round ran none of the suite's cases over it.

What the rule goes on dropping with the notice alone is a sample, and this round asks for no more code there: a word with a letter wrong and no field below it (`- chnage docs/a.md`), another verb (`- update …`), a heading, a quotation, a checkbox, and a table of operations. None can be told from prose by a word of the form. So the two sentences should promise what the code reads: an operation's word or a field's name in the wrong place is refused, and a line that holds neither is named as not read.

```python
    opens = re.compile(
        rf"\s*(?:[-*+]|\d+[.)])\s+[*_`]*(?:{kinds})\b"
        rf"|\s*(?:[-*+]\s+)?[*_`]*(?:{names})(?::[*_`]*|[*_`]+:)(?:\s|$)",
        re.IGNORECASE,
    )
```

```aicd
verdict: fixed 378ed34b9
answer: Settled the other way than the paste-ready clause, which adds two spellings to a list: the promise is taken back, not widened. No text says any more that a misspelt operation is refused and not lost. Given up: an operation whose own line is not in the form's spelling and that has no plain field line below it, such as `- change docs/a.md`, `* change`, `1. change`, `- **change** docs/a.md` or one whose fields stand in bold too, is named with the section's first line quoted and not refused; round 1's fix refused the first three. With a plain `file:`, `section:`, `from:` or `to:` line below it each is still refused, however its own line is spelt. The notice reaches the proofer and the settler, whose definition now has it take any other line there that says a rule changes as it takes a table's row. The case holds eight misspelt lines with their fields and without.
```

### 3. The refusal the new rule gives does not say how an operation is written

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/lib/items.py:52`, `apps/desktop/test/pr-check-rule-changes.test.ts:66`
evidence: executed `python3 <scratch>/test_tmp_p.py`; `git grep -n -F "outside an item" -- . ':!agentory/threads'`
```

Why it matters: a person who wrote `- Add a rule on the gate to docs/a.md` reads that the section "does not parse … : a line outside an item", and then the releases. "Item" is a word of the code, and nothing says what the line should have been. The notice for a section with no operation does say it: "an operation opens with a line `- add`, …". The rule of this fix now sends each misspelt operation to the poorer sentence. The command above listed the places that hold the words, and the search is a sample.

```python
            return found, (
                no,
                "a line outside an operation: each opens with `- add`, `- change`, "
                f"`- remove` or `- {NOTHING}` alone on its line, and its fields "
                "stand below it, each indented two spaces",
            )
```

```aicd
verdict: fixed 4d082b22f
answer: The paste-ready clause is taken as written. The sentence for a line below an operation that is no field of it was as poor, and says now how a field and its value are written. `git grep -n -F "outside an item"` outside the records prints nothing. The two sentences stand whole in the cases, which were red against the round's target. The rule of finding 1 sends fewer sections to the refusal: `- Add a rule on the gate to docs/a.md`, with no field below it, now gets the notice, which names the four lines too. Nothing is given up.
```

### 4. The attribution refuses a name with a version in it, and passes a session's own sentence written as a link

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/lib/first_part.py:58`, `apps/desktop/test/pr-check-first-part.test.ts`
evidence: executed `python3 <scratch>/test_tmp_p.py` and `python3 <scratch>/test_tmp_p2.py`
reopens: round-1#4
```

Why it matters: the pattern misses the kind it states on both sides.

- **A credit refused.** `Generated by Claude Opus 5.5.` ends a public pull request that round 1's search returned. The name's words may hold no word that opens with a digit and no hyphen, so that line, `Generated with Claude Code 2.1` and `Generated with GPT-5` are refused. The refusal tells the person that `Generated by` and a name is taken.
- **A sentence passed.** "A link alone" takes a Markdown link with up to 60 characters of text, so `[Do not merge this before the migration has run](https://example.com)` and `[This also mends the settle on Windows, which nobody ran](https://example.com)` pass, and so does either behind `### ` or `See-Also: `. Such a line credits nobody. It reaches the body unread, which P1 refuses.

No spelling round 1 found needs a text in brackets without `Generated with` or `Generated by` before it: the harness writes its session's address bare. With the fix below each of round 1's spellings passes, the first group passes and the second is refused. H2 and `FORM` then say "a bare link" where they say "a link alone".

What still passes is a trailer with an address, such as `Note-Well: nobody ran the suite <a@b>`, and `Generated by Hand`. Telling those apart is meaning, and a session has to dress a sentence up to write one, so they stay.

```python
    r"(?:Generated (?:with|by) |[A-Za-z]+(?:-[A-Za-z]+)+: )?https?://\S+"
    r"|Generated (?:with|by) \[[^\]]{1,60}\]\(https?://\S+\)"
    r"|Generated (?:with|by) [A-Z][\w-]*(?: [A-Z][\w-]*| v?\d+(?:\.\d+)*)*"
    r"|[A-Za-z]+(?:-[A-Za-z]+)+: [^<>]{1,60} <[^<>\s]+@[^<>\s]+>"
```

```aicd
verdict: fixed 381ac15db
answer: A shorter rule than the paste-ready one: `Generated with` or `Generated by` and at most four words, a trailer and a bare address or a name with its e-mail address, or a bare address alone. A name with a version, `GPT-5` and `claude-code` pass, and both sentences written as links are refused, bare, behind `### `, behind a trailer's key and behind `Generated by`. Given up: a credit of more than four words, a link in brackets without `Generated with` or `Generated by` before it, and any test of the words themselves, so four words of anything after `Generated by` pass, a short link's text among them, and so does a trailer such as `Note-Well: nobody ran the suite <a@b>`. The README says that the check does not tell those from a credit. The cases were red against the round's target, and each part of the pattern is red under a mutant (5 of 5). H2, the refusal and the docstring agree. The answer to finding 4 of round 1 describes the pattern this replaces.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the row is found by the words it opens with. #924, #1027 and #1161, three of the seven, pass with their real heads and bodies. The case holds a row in the older words, and the ground of the `chosen` row says what is true of each release.

```aicd
confirms: round-1#2
```
What holds: `parse` reads where the section ends before it takes a fence off, so a heading inside a fence is a line of the section and is refused at its line. The three sections round 1 probed are refused, and a fence round one operation reads as before. The answer lists what the replaced lines handled, and the comparison case holds each fence form.

```aicd
confirms: round-1#5
```
What holds: the refusal of a line of `pr.md` says to take it out in both places, and that the inspection stands is true, since the file is a closing record. The one of a missing row names no release and says to write the row and to have the branch inspected again. The plugin's line points at the workflow, which is what a person of a connected repository can change, and promises no release that may not exist.

What matched: the notice of open rows leaves out what another arm answers. `broad_gate` refuses a ready pull request with no gate record, with none of the broad gate's own runs in it, or with a newest run behind HEAD: with `trail/gate.md` taken from the head of #1992 the check refuses at that file. Where the base's `Test runner` names a check, that arm is not asked, and a notice says that this check does not read how the named one ended, as the README has it. The answerers of this kind in the history this round sampled all name the broad run alone.

What matched: of round 1's 34 pull requests, nine were judged again with two that passed before. #1421, #1661, #1756, #1896, #1944 and #1960 are refused for a session's own lines in `pr.md` and for nothing else.

What matched: the two editions of `docs/aicd.md` say one thing on the row the notice leaves out, and the frame's two operations hold the same words.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file that grew past its guide, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck | the branch's head | the broad run |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_p.py`: 41 sections through `parse` and 21 lines through `outside`, at the target | the sections of findings 1 and 2 and the lines of finding 4 behave as those say; round 1's sections of its findings 2 and 3 are all refused |
| `python3 <scratch>/test_tmp_p2.py`: the same with the fixes of findings 1, 2 and 4 | the four sections of finding 1 pass as not read, the two of finding 2 are refused, and finding 4's two groups read as they should. `Generated by claude-code` in small letters and two links in one line are still refused |
| `python3 <scratch>/test_tmp_real2.py`: the base's check and the target's over 11 merged pull requests with their real bodies | 5 pass under both; 6 are refused by the target's, for lines of `pr.md` alone |
| the target's check over the head of #1992 with `trail/gate.md` taken away | refused at `trail/gate.md`: "git carries no gate record" |
