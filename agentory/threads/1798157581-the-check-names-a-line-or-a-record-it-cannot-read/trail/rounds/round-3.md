# Review round 3: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

```aicd
target: c0e8914f7, fixes 49f5d15b1..c0e8914f7
```

`<scratch>` below is this round's scratch directory, and `<scratch>/clone` a clone at the target.

## Findings

### 1. A misspelt operation the check no longer refuses is given to the proofer and the settler, and neither definition has them read it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/settler.md:83`, `apps/desktop/role-bundle/agents/proofer.md:184`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:132`, `apps/desktop/test/role-bundle-settle.test.ts:61`
evidence: read `apps/desktop/role-bundle/agents/settler.md:79`, `apps/desktop/role-bundle/agents/proofer.md:184`; executed `python3 <scratch>/test_tmp_p.py`, `git grep -n "Take any other line there" -- .` and `git grep -n "A field a check reads" -- . ':!agentory'`
regression: round-2#2
```

Why it matters: the unit is the settler's sentence that the fix of round 2's finding 2 added. The frame has the check name such an operation and leave its reading to the roles, and the fix wrote F5 to say that the settler takes "an operation misspelt with no field". The shipped sentence says less, so a rule that Owlery's own framer wrote as `- **change** docs/a.md`, with its fields in bold below, can leave with the settled records and never reach a policy document. The check that would have stopped it is green, and its notice stands in a log that neither role is handed.

- **The settler.** "Take any other line there that says a rule changes the same way" follows "A section that holds no operation and holds a table of `Rule` and `Document` is the form the AgenticSeal plugin writes". "There" is that section, with its table. A section that holds the misspelt operation alone is not of that kind, and the next sentence speaks only of one that says no rule changes. "The same way" is also how a table's row is written in, and a row has one sentence, where an operation has text it takes out and text it puts in.
- **The proofer.** The notice says that the section "is read by the proofer", and `frame/plan.md` rests on "the notice and the proofer". Its definition, and the review skill beside it, tell a round not to read a record for a field a check reads, because the check "refuses it where it is malformed". That was so of this section before this work and is not so now.

**Chain:** none. No `reopens:` or `recurs:` line stands here, so this is the first finding of its own. It asks for no other spelling in the check, and takes the choice of round 2's answers as made: what is given up in the script has to be said to the roles it is given to.

The fix owes the case of the settler's text, F5's own words, and a case on the proofer's sentence. The last two commands above listed where the two sentences stand; the search is on their words and so a sample.

```text
apps/desktop/role-bundle/agents/settler.md, in place of "Take any other line there that says a rule changes the same way.":

   A section that holds no operation may also hold, with a table or with
   none, a rule change in words the form does not have, such as an operation
   whose line or fields are misspelt. Read which document and heading it
   names, what it takes out and what it puts in, write that as you write an
   operation, and name the design and the line in your answer.

apps/desktop/role-bundle/agents/proofer.md, after "so a round does not read a record for it.", and the same in apps/desktop/role-bundle/skills/code-review/SKILL.md:

`## Rule changes` is the exception: the check refuses nothing in a section
that holds no line of the form (`docs/forms/the-rule-changes.md` *Rule
changes*), so a round reads such a section, and one that states a rule change
in words of its own is a finding, unless it is the AgenticSeal plugin's table.
```

```aicd
verdict: fixed 00456cf6e
answer: The round's text is taken in all three role texts, shortened. The settler reads a rule change stated in words the form does not have, in a section with the plugin's table or with none: it reads the document, the heading, the text taken out and the text put in, writes that as an operation, and names the design and the line in its answer. The proofer's definition and the review skill name a `## Rule changes` with no operation as the one record the check refuses nothing in, have a round read it, and make a rule change stated there in words of its own a finding, unless it is a row of the AgenticSeal plugin's table. The form, the README and the notice now name the proofer and the settler as the readers, and F3, F5, item 3 of *Scope*, R1, the ground of the `chosen` row and the changelog say the same. The settler's text and the form are held by F5's case, and the proofer's sentence and the skill's by the case that lists what a round reads; both were red against the round's target. `git grep -n "Take any other line there"` prints this work item's round record alone. `git grep -n "A field a check reads"` prints the two role texts, where the exception follows the sentence, and that case. `docs/forms/the-round-record.md`, "A line that a check reads is the check's", stands: the check reads no line of such a section as the form's. No code of the check's reading changed, and nothing is given up.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `parse` holds a section to the form only where a line is one of the four opening lines alone or opens with `file:`, `section:`, `from:` or `to:`. The four sentences of the finding pass with the notice, and so do `- none` with a `why:` below it and an empty section. The answer's list of what is given up is true of the code: `- replace` alone passes, and with a plain field below it is refused.

```aicd
confirms: round-2#2
```
What holds: the promise is taken back in each text that made it. The form, the README, the docstring, F3 and the changelog say what the script reads and no more, and the first two say outright that an operation written otherwise, with no such field below it, is not refused. Each of round 2's misspelt lines is named with the section's first line quoted. Where a table stands first and the misspelt line below it, the notice quotes the table's head, as the texts say it does. Finding 1 is about who reads the line then, and not about this rule.

```aicd
confirms: round-2#3
```
What holds: the refusal says how an operation opens and where its fields stand, and the one of a line below an operation says how a field and its value are written. A person can mend the line from either.

```aicd
confirms: round-2#4
```
What holds: `Generated by Claude Opus 5.5.`, `Generated with Claude Code 2.1`, `Generated with GPT-5` and `Generated by claude-code` pass, and each sentence written as a link is refused, behind `### ` and behind a trailer's key too. What is given up is said in `pr-check/README.md` for a person and in H2 for the session: up to four words after `Generated by`, and a trailer with an address, pass whatever they say. That is little to give up, since a line of four words says little.

What matched: the merge of the base with #1997 and #1998 brought no resolution of its own, and nothing in it contradicts this work. `docs/aicd.md` and `pr-check/lib/left_steps.py` as merged speak of the steps left for a person, and this work's paragraph on `pr.md` stands beside them in both editions.

What matched: seven more of round 1's pull requests read as they should. #1013, #1077 and #1996 pass, and #1585, #1746, #1836 and #1954 are refused for a session's own lines in `pr.md` alone. No attribution of a real pull request among them is refused.

What matched: the fix diff changes no wiring, only the pattern of `parse`, the pattern of the attribution and two sentences, and the closes name a mutant red for each part of the two patterns. This round ran no break of its own.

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
| `python3 <scratch>/test_tmp_p.py`: round 2's sections and lines again at the target, with 9 more sections and 7 more lines | each behaves as the confirmations above say. Round 1's five misspelt operations, each with a plain field below it, are refused, and so are its three fences with a heading inside |
| `python3 <scratch>/test_tmp_real3.py`: the base's check and the target's over 7 merged pull requests with their real bodies | 3 pass under both, and 4 are refused by the target's for lines of `pr.md` alone |
