# Review round 2: 1797542333-a-from-matching-a-line-start-places

```iadd
target: d62ae65cb, fixes 15b73de90..d62ae65cb
```

This round verifies the fix pass of round 1. Its range runs from `15b73de90`, the commit of round 1's record, to `d62ae65cb`. That range holds the orchestrator's correction of the frame (`e47e3c02e`), the fix (`afc96f9aa`), the second edit of the `gaps.md` row (`0ae0be08d`) and the close (`d62ae65cb`). The round opened round 1's record first. It then read issue #1146 with `gh issue view 1146` and the fix diff, and ran its probe, before it opened the other records. Stage 2 read the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` at the target.

This round carried two facts from round 1 and did not establish them again, because the fix diff touches neither file. The first is that nothing in the repository calls the units removed from `pr-check/skills/settle/scripts/rule_changes.py`. The second is that Owlery's settle writes no file (`apps/desktop/src/daemon/settle.ts`).

## Findings

### 1. The fixed rule names two of the ways a later operation breaks a line, and leaves out a `remove` that cuts a line's start and a `from` left in the section twice

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:67`, `apps/desktop/role-bundle/agents/proofer.md:164`, `apps/desktop/test/role-bundle-review.test.ts:582`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:7`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/design.md:34`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/design.md:48`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/questions.md:13`
evidence: executed python3 -I <scratch>/test_tmp_placement.py, where <scratch> is the round's scratch directory and the probe loads `apply_op` from `git show origin/release/v0.10.2:pr-check/skills/settle/scripts/rule_changes.py`; git grep -n -F -e 'places nowhere' -e 'writes again' -e 'no longer in the section' -- apps/desktop/role-bundle apps/desktop/test agentory/threads/1797542333-a-from-matching-a-line-start-places ':!*/trail/rounds/*'
regression: round-1#1
recurs: round-1#1
```

Why it matters: the proofer bullet the fix wrote (`proofer.md:164-170`) and the form's sentence it cites (`the-rule-changes.md:67-71`) now list the cases a proofer names. Neither text names a `remove` whose `from` quotes only the start of a line an earlier `to` extended. Neither names a `from` that the earlier operations left in its section more than once. Both cases are the issue's class: a `from` that quotes part of a line, read against what the earlier designs wrote. A proofer that follows the bullet names neither case. A settle then writes a broken rule line, or leaves the operation unplaced, with no finding raised before the inspection.

The probe ran the base's `apply_op`, which places as H1 states (round 1's probe, run again). It put earlier design A first, which changes `check: tests/a.py` to `check: tests/a.py tests/b.py`. Four later operations then ran after A:

- A `remove` whose `from` is `check: tests/a.py` left the line as `tests/b.py`. The `check:` label is gone, and the earlier design's file stands alone on the line. H1 itself says the text beyond the `from` stands after the later operation (`the-rule-changes.md:62-63`). So this is what any settle held to H1 writes. The bullet's first test asks whether the `from` is no longer in the section, and the `from` is still there. The second test asks whether the `to` writes the addition again, and a `remove` has no `to`. Neither test is met, and nothing names the operation.
- Earlier design A2 added a second line, `check: tests/a.py tests/x.py`. A later `change` whose `from` is `check: tests/a.py` was then not placed: "the `from` text appears 2 times in section `S`". The `from` is still in the section, so the bullet's "no longer in the section" is not met, and the operation's `to` is lost unnamed.
- The two cases the fix names behave as the bullet says. A `to` that restates `tests/b.py` wrote it twice, and a `from` that A took out was "not in section `S`".

The list of cases is whole by construction for the placement H1 states. The method took the base's `apply_op` apart by its branches for a later `change` or `remove`. The `from` is found nowhere, so the operation is not placed. The `from` is found more than once, so it is not placed. The `from` is found once and the operation is a `change`, so either its `to` restates an earlier addition and the line holds it twice, or the line keeps both additions. The `from` is found once and the operation is a `remove`, so it cuts the quoted text and leaves the rest of the line. The fix names the first branch and the restating `change`. It names neither the second branch nor the `remove`.

This is a regression of the fix pass. The defect stands in the bullet and the form's sentence, both of which `afc96f9aa` rewrote, and the case at `role-bundle-review.test.ts:582` pins the rewritten texts. This round shares that unit with round 1's finding 1. Before the fix, the bullet named an operation whose `from` "quotes only part of a line one of them writes" and whose `to` "leaves out what that design's `to` adds". A `remove` keeps none of the line's addition, so that wording reached the `remove` case. The rewritten bullet keeps only the two tests above. The frame told the build to write exactly those two. The corrected *Scope* item 3 (`frame/design.md:34`) and the first acceptance row (`frame/design.md:48`) name only "no longer in the section" and "writes again". The fix took them whole from round 1's paste-ready snippet, and round 1's grounds said "a later operation loses text in two cases". So the defect came from round 1's own list of cases, which the correction and the fix both copied. The close's `answer:` lists no inputs the replaced bullet handled, which `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* asks of a fix that replaces how a unit decides. So it does not show that the `remove` case was weighed.

The search on the evidence line lists each statement of the two-case rule outside the round records. It finds the form at `:68`, the proofer at `:168`, the case at `role-bundle-review.test.ts:582`, `:585` and `:591`, `changelog.md:7`, `frame/design.md:34` and `:48`, `frame/questions.md:13`, `gaps.md:7` and `:8`, and the correction row at `frame/plan.md:52`. The search is a sample under contract rules 12 and 19, because a statement in other words escapes it. The snippet below covers the form and the proofer. The fix pass also owes the case's title and its two `toContain` strings at `role-bundle-review.test.ts:582-593`, and a red run of each. It owes the real-path scenario at `gaps.md:7`, which needs a later `remove` of the line's start and a `from` left twice, each drawing a finding. It owes the row at `gaps.md:8` and the bullet at `changelog.md:7`. *Scope* item 3, the first acceptance row and Q1's narrowed option at `frame/questions.md:13` are the orchestrator's to correct by a correction row before the fix.

```markdown
<!-- apps/desktop/role-bundle/docs/forms/the-rule-changes.md, the bullet at :61, its last sentence (:67-71) replaced -->
  adds, and where both cannot stand, the code the rule names decides. A
  later `to` that writes again, beyond its `from`, what an earlier `to`
  added puts that text on the line twice. A later `remove` whose `from`
  quotes only part of a line an earlier `to` wrote leaves the rest of that
  line, the earlier addition among it, standing without the text the
  `remove` took. A later `from` that the earlier operations, placed in
  merge order, took out of its section, or left in it more than once,
  places nowhere. The proofer names each at review.

<!-- apps/desktop/role-bundle/agents/proofer.md, the bullet at :164-170 -->
- each `change` or `remove` of the work item's `## Rule changes`, read
  against the other unsettled designs under `agentory/threads/` that name
  the same file and section, their operations placed first in merge order
  as `docs/forms/the-rule-changes.md` *Rule changes* places them: where
  its `from` is no longer in the section or stands in it more than once,
  where its `to` writes again, beyond its `from`, what one of their `to`s
  added, or where it is a `remove` whose `from` quotes only part of a line
  one of their `to`s wrote, name the operation and that text as a finding,
  citing that form;
```

```iadd
verdict: fixed 3a4638975
answer: The form's sentence and the proofer's bullet now name a later remove whose from quotes only part of a line an earlier to wrote, and a from that the earlier operations left in the section more than once, beside the two cases they named. The case at role-bundle-review.test.ts has the title and both strings updated. It was shown red with agentic red --from HEAD~1 over each text alone: over the form it failed at the assertion on the form's sentence (line 584), over the proofer's file at the assertion on the bullet (line 590). The real-path row of gaps.md now owes a proofer a later change that writes an earlier file twice, a from that places nowhere, a remove of the line's start, a from left twice, and no finding on a pair kept whole; its Q1 row and changelog.md name the same cases. Inputs the replaced bullet handled: a from gone from the section, a to that restates an earlier addition; both are still named. The search for each statement of the two-case rule over apps/desktop and this work item's records, apart from round records, was read again; it is a sample under rule 19.
```

### 2. The plan's phase row still has the proofer name a later operation that drops an earlier addition, and the row recording the frame's correction is no correction row

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:33`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:52`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:3`
evidence: executed git grep -n -i -w -e 'drop' -e 'drops' -e 'dropped' -- agentory/threads/1797542333-a-from-matching-a-line-start-places apps/desktop/role-bundle ':!*/trail/rounds/*'; read `skills/implement/SKILL.md` *Document layout* (the paragraph opening **A correction row is what the frame states.**) and `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* (the paragraph opening **A decision made after the frame is committed stands as a correction row**), both the plugin's
reopens: round-1#1
```

Why it matters: the close of round 1's finding 1 does not hold for every statement of the fact it repaired. The close says the search for the old wording over this work item's records "finds none left". The *Delivers* cell of phase 1 in *Phases* (`frame/plan.md:33`) still says "its proofer names a later operation that drops an earlier one's addition before the inspection". Round 1 found that the pair this sentence calls a drop loses nothing under H1. The fix no longer has the proofer name it, and the corrected *Scope* item 3 says "the proofer names nothing for it". So the defect round 1 named still stands in this cell. `changelog.md:3` says the same in other words: "the proofer reads for a drop before the inspection". The fix's search missed both, because it looked for the old wording and these sentences state the fact in other words.

The correction did not reach the *Phases* cell because of how it was written. The orchestrator recorded the decision in the row at `frame/plan.md:52`. That row's `Judgment` cell opens with "Which correction of the frame round 1's finding 1 owes:" and not with `Which frame statement this corrects:`. By `skills/implement/SKILL.md` *Document layout*, a row that does not open with those words "corrects nothing", and each reader holds the frame's sentence. The row does say frame sentences were replaced. In their place, the orchestrator rewrote *Scope* item 3 and the first acceptance row of `frame/design.md` in place. `skills/implement/orchestration.md` reserves in-place rewrites for the parts a script reads: `## Rule changes`, `## Removes`, a row of *Phases*, *Operational impact*, a row of `frame/questions.md` and a keep file. The *Phases* row is one of those parts, and it was the one left unchanged. A reader of the frame therefore holds the *Delivers* cell as the frame's statement. The inspector holds the build to "names a later operation that drops an earlier one's addition", finds that the proofer's bullet names no such operation, and withholds. The release brief's item 6 records that 0.10.1's inspector withheld once on exactly this kind of mismatch. `agentic pr-body` also copies the plan into the pull request body, and the body would state the old rule. The changelog's line reaches the release notes and tells a person the proofer reads for a drop.

The search on the evidence line lists each sentence of the records that says the proofer names a drop. It finds `frame/plan.md:33` and `changelog.md:3`. The other matches are history of the defect before the fix (`frame/design.md` G4, G5 and G7, `frame/questions.md:6-7`, the rejected row at `frame/plan.md:19`, `routing.md:19`, `changelog.md:14`) or unrelated texts of the bundle. The search is a sample under contract rules 12 and 19. The fix below covers the three places. Where finding 1's correction is written as well, one correction row can carry both, and the *Delivers* cell then names the cases finding 1 adds.

```markdown
<!-- frame/plan.md:52, the Judgment cell, replaced -->
| 2026-12-18 | Which frame statement this corrects: `frame/design.md` *Scope* item 3; the first row of `frame/design.md` *User scenarios & acceptance*, "A later design writes again what an earlier one added"; `frame/questions.md` Q1, its question and its **narrowed** option; and the *Delivers* cell of phase 1 in `frame/plan.md` *Phases*, "its proofer names a later operation that drops an earlier one's addition". In their place: the proofer reads each `change` or `remove` of the work item's `## Rule changes` against the other unsettled designs under `agentory/threads/` that name the same file and section, their operations placed first in merge order as H1 places them. Where its `from` is no longer in the section, or its `to` writes again, beyond its `from`, what one of their `to`s added, it names the operation and that text as a finding, citing H1. A later operation whose `from` quotes only the start of a line an earlier `to` extended, and whose `to` leaves that addition out, loses nothing under H1, and the proofer names nothing for it. | <the Grounds cell as it stands> | <the Judged against cell as it stands> |

<!-- frame/plan.md:33, the Delivers cell of phase 1, its middle clause replaced in place -->
its proofer names, before the inspection, a later operation that places nowhere or writes again what an earlier one's `to` added,

<!-- changelog.md:3, its last sentence replaced -->
The role bundle's texts now say how two operations on one line stand, and the proofer names, before the inspection, a later operation that places nowhere or writes an earlier addition again.
```

```iadd
verdict: fixed 3a4638975
answer: changelog.md's lead paragraph now says the proofer names, before the inspection, a later operation that places nowhere or writes an earlier addition again, or removes only part of a line an earlier addition extends. The Delivers cell of phase 1 and the correction row of frame/plan.md were rewritten by the orchestrator at 381a2d66c and are not edited here.
```

## Confirmations

What matched: whether what worked before still works. The fix diff changes two texts of the role bundle, the title and two strings of one case, and records. It changes no code that runs (read, `git diff 15b73de90..d62ae65cb -- ':!agentory'`). The facts round 1 confirmed for the removal under `pr-check/` are carried, as the opening says.

What matched: whether the tests protect the fix. The fix diff touches two seams, the proofer's text and the form's sentence, both of which reach a role session's prompt. The case at `apps/desktop/test/role-bundle-review.test.ts:582-593` asserts each whole sentence with `toContain` on the file's text with whitespace collapsed (read). A deleted or reworded sentence fails that assertion, so reading settles that the case can fail on each seam. The close's two `agentic red` runs were read as a claim and not run again.

What matched: whether the change does what the issue asks, for its second *Done when* item. Carried from round 1. The fix diff touches neither `apps/desktop/role-bundle/skills/implement/SKILL.md` nor `apps/desktop/src/daemon/settle.ts`. The first *Done when* item is a row of `## Not judged`.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, run from `<root>`, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.2." and exited 0, so no file is owed a line (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, run from `<root>`, printed no line and exited 0, so no case is owed a line (executed).

What matched: no record of the work item names the machine. `git grep -n -E '/Users/|/private/|/tmp/' -- agentory/threads/1797542333-a-from-matching-a-line-start-places` matched only the pattern quoted in round 1's own confirmation (executed). The fix diff names no other product: a case-insensitive search of its lines for the names of other editors and agents printed nothing (executed).

## Nits

| What differs | Location |
|---|---|
| The close of round 1's finding 1 reads `fixed 0ae0be08d`, a commit that changes `gaps.md` alone. The proofer, form and case changes stand in `afc96f9aa`, its parent, which the close's `answer:` describes. Both are ancestors of HEAD. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/trail/rounds/round-1.md:45` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the change does what the issue's first *Done when* item asks. The issue names every operation whose `from` matches part of a line, and the change has the proofer name only the cases the frame lists. Q1 still stands open with the narrowed reading as its default, so the frame's narrowing is its own word, and this round takes it as no pass. Finding 1 bears on what the narrowed reading names. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/questions.md:13` | a person, on Q1 |
| The first *Done when* item on the real path: a proofer started from the branch's bundle on a scratch repository. The row names its party as the plan's cell does. Finding 1 changes the scenario it owes. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7` | the orchestrator |
| The broad gate at the target. The suite is `unverified` here, and no round runs it. | the work item | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/test_tmp_placement.py`, with `<scratch>` the round's scratch directory. It holds the base's `pr-check/skills/settle/scripts/rule_changes.py` and `passages.py` from `git show origin/release/v0.10.2:...`, and a copy of `pr-check/lib`, which the branch leaves unchanged (`git diff --quiet origin/release/v0.10.2 HEAD -- pr-check/lib` exited 0) | exit 0. A then a `change` quoting the line's start: `check: tests/a.py tests/c.py tests/b.py`. A then a `change` that restates `tests/b.py`: `check: tests/a.py tests/b.py tests/c.py tests/b.py`. A then a `remove` of `check: tests/a.py`: the line reads `tests/b.py`. A2, which adds `check: tests/a.py tests/x.py`, then a `change` of `check: tests/a.py`: not placed, "the `from` text appears 2 times in section `S` of docs/r.md". A3, which changes the line to `check: tests/z.py`, then a `change` of `check: tests/a.py`: not placed, "the `from` text is not in section `S` of docs/r.md" |
