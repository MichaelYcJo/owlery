# Review round 3: 1797542333-a-from-matching-a-line-start-places

```iadd
target: 451fa6326, fixes 31a00b5f0..451fa6326
```

This round verifies the fix pass of round 2. Its range runs from `31a00b5f0`, the commit of round 2's record, to `451fa6326`. The range holds the orchestrator's correction of the frame (`381a2d66c`), the fix (`3a4638975`) and the close (`451fa6326`). The round opened round 2's record first. It then read issue #1146 with `gh issue view 1146`, the fix diff, and the code and texts the diff changes, and ran its probe, before it opened the other records. Stage 2 read the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and the records of rounds 1 and 2 at the target.

This round carried two facts from round 1 and did not establish them again, because the fix diff touches neither `pr-check/` nor `apps/desktop/src/`. The first is that nothing in the repository calls the units removed from `pr-check/skills/settle/scripts/rule_changes.py`. The second is that Owlery's settle writes no file (`apps/desktop/src/daemon/settle.ts`).

## Findings

### 1. The fixed rule names a `remove` by whether an earlier `to` "wrote" the line, which reads two ways: one misses a `remove` that leaves an earlier addition alone on the line, the other names removes that lose nothing

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/proofer.md:164`, `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:69`, `apps/desktop/test/role-bundle-review.test.ts:582`, `apps/desktop/test/role-bundle-review.test.ts:585`, `apps/desktop/test/role-bundle-review.test.ts:591`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/design.md:34`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:33`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:52`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/questions.md:13`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:8`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:3`, `agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:7`
evidence: executed python3 -I <scratch>/test_tmp_placement.py, where <scratch> is the round's scratch directory and the probe loads `apply_op` from `git show origin/release/v0.10.2:pr-check/skills/settle/scripts/rule_changes.py`; git grep -n -F -e 'part of a line' -- apps/desktop/role-bundle apps/desktop/test agentory/threads/1797542333-a-from-matching-a-line-start-places ':!*/trail/rounds/*'
regression: round-2#1
recurs: round-2#1
```

Why it matters: the proofer bullet the fix wrote (`proofer.md:164-172`) has the proofer name "a `remove` whose `from` quotes only part of a line one of their `to`s wrote". The form's sentence (`the-rule-changes.md:69-71`) says the same of "a line an earlier `to` wrote". Whether a line is one an earlier `to` "wrote" has two readings: a line whose whole text that `to` wrote, or a line that holds any text that `to` wrote. The frame measured that most operations quote part of a line (`frame/design.md` G6: 403 of 653 found, and 255 of 273 since release 0.8.0), so an earlier `to` usually writes part of a line, and the two readings part on most pairs. Each reading is wrong in one direction. The probe ran the base's `apply_op`, which places as H1 states, on the section `The rule.` / `check: tests/a.py`:

- **The first reading misses a loss.** An earlier design changes `tests/a.py` to `tests/a.py tests/b.py`, quoting part of the line as G6 says framers mostly do. A later `remove` of `check: tests/a.py`, the whole line as the tree holds it, left the line as `tests/b.py`. The `check:` label is gone and the earlier file stands alone, which is the case round 2's finding 1 asked the proofer to name. The earlier `to` wrote `tests/a.py tests/b.py` and not the line, so under the first reading the bullet names nothing.
- **The second reading names a remove that loses nothing.** An earlier design changes the second sentence of the one-line paragraph `First sentence one. Second sentence two.`. A later `remove` of the first sentence left `Second sentence two, changed.`, which is what both designs meant. The `remove` quotes part of a line that holds text an earlier `to` wrote, so under the second reading the bullet makes the proofer open a finding, and a fix pass has nothing to fix. The same reading names a later `remove` that quotes the earlier addition itself, such as `tests/b.py`, which a framer writes only after reading that addition, as the form's sentence on quoting another design's `to` (`the-rule-changes.md:58-60`) asks.

What tells the losing `remove` from the others is the `remove`'s own `from`: it was a whole line of the section as the tree holds it, and it is only part of a line once the earlier operations are placed. That condition has one reading. It names the probe's first case. It does not name the paragraph case or the `remove` of the addition itself, because neither `from` is a whole line in the tree.

This is a regression of the fix pass. The unit is the `remove` clause of the proofer bullet and of the form's sentence, which `3a4638975` added, and the case "states in the rule-change form that an operation's to stands in place…" at `role-bundle-review.test.ts:582`, whose callback pins both texts and which round 2's finding 1 also named. So this finding recurs on that case's callback. *Scope* item 3 as `381a2d66c` corrected it (`frame/design.md:34`) and the correction row (`frame/plan.md:52`) state the same words, "a `remove` whose `from` quotes only part of a line one of their `to`s wrote". The fix copied them from round 2's paste-ready snippet. Round 2's grounds named the case as "a `remove` whose `from` quotes only the start of a line an earlier `to` extended", and the snippet widened it to "part of a line" "wrote". So the defect came from round 2's own snippet, which the correction and the fix both took whole. For the same reason this round writes no `confirms:` line for round 2's finding 1: under the first reading, the fix leaves standing the case that finding named, wherever the earlier `to` quoted less than the whole line.

The paste-ready fix below replaces how the clause decides. The replaced clause handles three kinds of `remove`. The first is a `remove` of a whole line an earlier `to` extended, which round 2 named, and the fix keeps it. The second is a `remove` of one sentence of a line where an earlier `to` changed another sentence; the fix drops it, since it loses nothing under H1. The third is a `remove` that quotes an earlier addition itself; the fix drops it too, since its framer read the addition.

The search on the evidence line lists each statement of the clause outside the round records. It printed the proofer at `:170`, the form at `:70`, the case at `role-bundle-review.test.ts:582`, `:585` and `:591`, `frame/design.md:34`, `frame/plan.md:33` and `:52`, `frame/questions.md:13`, `gaps.md:7` and `:8`, and `changelog.md:3`, `:7` and `:14`. It also printed H1's own sentence at `the-rule-changes.md:65` and `frame/design.md:63`, and G6 at `frame/design.md:23`. Those three state that a later `to` restates nothing of the earlier, which holds under both readings, so the fix leaves them. `changelog.md:14` is the history of the first commit. `gaps.md:7` is finding 2's. The search is a sample under contract rules 12 and 19, because a statement in other words escapes it. The snippet covers the form, the proofer, the case, `gaps.md:8` and `changelog.md:3` and `:7`. The fix pass owes a red run of the case over each text. *Scope* item 3, the *Delivers* cell of phase 1, the correction row's statement and Q1's question and **narrowed** option are the orchestrator's to correct by a correction row before the fix, each with the condition the proofer bullet below states.

```markdown
<!-- apps/desktop/role-bundle/docs/forms/the-rule-changes.md, the bullet at :61, :68-74 replaced -->
  later `to` that writes again, beyond its `from`, what an earlier `to`
  added puts that text on the line twice. A later `remove` whose `from` is
  a whole line of the section as the tree holds it, and only part of a
  line once the earlier operations are placed in merge order, takes that
  text and leaves what the earlier operations added to the line standing
  without it. A later `from` that the earlier operations, placed in merge
  order, took out of its section, or left in it more than once, places
  nowhere. The proofer names each at review.

<!-- apps/desktop/role-bundle/agents/proofer.md, the bullet at :164-172 -->
- each `change` or `remove` of the work item's `## Rule changes`, read
  against the other unsettled designs under `agentory/threads/` that name
  the same file and section, their operations placed first in merge order
  as `docs/forms/the-rule-changes.md` *Rule changes* places them: where
  its `from` is no longer in the section or stands in it more than once,
  where its `to` writes again, beyond its `from`, what one of their `to`s
  added, or where it is a `remove` whose `from` is a whole line of the
  section as the tree holds it and only part of a line once their
  operations are placed, name the operation and that text as a finding,
  citing that form;

<!-- apps/desktop/test/role-bundle-review.test.ts:582, the title's last clause -->
or removes a whole line an earlier addition extends (H1 and Scope items 1 to 3 of #1146)
<!-- :585 and :591: each toContain string takes the text above, whitespace collapsed -->

<!-- agentory/threads/1797542333-a-from-matching-a-line-start-places/changelog.md:3, the last clause -->
or that removes a whole line an earlier addition extends.

<!-- changelog.md:7, the last clause -->
or that is a `remove` whose `from` is a whole line of the section as the tree holds it and only part of a line once their operations are placed.

<!-- gaps.md:8, each "remove(s) part of a line an earlier addition extends" -->
remove a whole line an earlier addition extends
```

```iadd
verdict: deferred #1491
answer: The chain of findings on the cases the placement loses text in reached its third finding at this round, so by CLAUDE.md *Review* the fix passes from this round take the open must findings alone; #1491 holds this finding with the round's paste-ready text.
```

### 2. The real-path scenario of `gaps.md` puts a second line with the `check:` line's text in the section, so every later operation on that line stands twice, and the run cannot show the restated file, the orphaned file or the pair that loses nothing

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7`
evidence: executed python3 -I <scratch>/test_tmp_placement.py, where <scratch> is the round's scratch directory, its cases `gaps 1` to `gaps 5` and `fix 1` to `fix 5`; read `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7`
regression: round-2#1
```

Why it matters: the orchestrator builds the scratch repository of the first *Done when* item's real-path run from this row and closes the row by what the run shows. The row's second sentence reads: "The earlier design's `change` adds a file to a `check:` line of a paragraph, and a second earlier design adds a second line that begins with the same text." The same text is the `check:` line's. The first later operation, the third and the fifth design's `change` all quote that line as it stood before, `check: tests/a.py`. With the second line in the section, that `from` stands there twice. The probe placed the scenario as the row states it, the earlier design's `change` and the second design's added line `check: tests/a.py tests/x.py` first. The first, third and fourth operations and the fifth design's `change` each came back "the `from` text appears 2 times in section `S`", and none of them placed. So a proofer acting on the bullet names the fifth design, which the row says "must draw no finding", and names the first and third for standing twice and not for the file written twice or the file left alone. The run cannot observe what the row asks, so the orchestrator either records a failed run on a sound build or closes the row on a run that showed two of the four cases.

The defect is a regression of the fix pass. `3a4638975` rewrote this row to answer round 2's finding 1, which owed a `from` left twice beside the other cases, and wrote the second line with the text the other operations quote. The row is a record alone, so the fix is the row. The snippet below gives the second line a text only the fourth operation quotes, and runs the fifth design against the two earlier designs alone. The probe placed it: the first operation gave `check: tests/a.py tests/b.py tests/c.py tests/b.py`. The second was not placed ("not in section"). The third left `tests/b.py`. The fourth was not placed ("appears 2 times"). The fifth design's `change` gave `check: tests/a.py tests/c.py tests/b.py`. The third operation's wording follows finding 1's condition. The *Verified by* cell of phase 1 is a nit below.

```markdown
<!-- agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7, the Item cell, replaced -->
The first *Done when* item of #1146 on the real path: a proofer started from a checkout of the branch, with the role bundle as its plugin and `owlery:proofer` as its agent, as `apps/desktop/role-bundle/README.md` *The two launches* starts one, in a scratch repository whose records root holds unsettled designs on one section of a policy document. The section holds the lines `The rule.`, `check: tests/a.py` and `See also: notes.`. The earlier design holds two `change`s: one adds `tests/b.py` to the `check:` line, and one rewrites `The rule.` as `The new rule.`. A second earlier design adds the line `See also: notes. More notes.`. The later design holds four operations on that section: a `change` of `check: tests/a.py` whose `to` writes `tests/b.py` again beside its own file; a `change` of `The rule.`, which places nowhere; a `remove` of `check: tests/a.py`, a whole line in the tree, which leaves `tests/b.py` alone on the line; and a `change` of `See also: notes.`, which stands twice in the section. A fifth design, run against the two earlier designs alone, holds a `change` of `check: tests/a.py` whose `to` adds its own file and leaves `tests/b.py` out; it keeps both additions under H1 and must draw no finding. The run must observe a round record with a finding for each of the four operations, naming the text it writes twice, leaves alone or cannot place, none for the fifth, and that cites `docs/forms/the-rule-changes.md` *Rule changes*. A record that rests only on the cases of `apps/desktop/test/role-bundle-review.test.ts` reading the proofer's text shows the text, and no run of a proofer.
```

```iadd
verdict: deferred #1491
answer: Deferred with finding 1, since the chain reached its third finding at this round; #1491 holds the scenario's fix.
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: the *Delivers* cell of phase 1 (`frame/plan.md:33`) no longer has the proofer name a drop, and `changelog.md:3` no longer says the proofer reads for a drop (read at the target). The row at `frame/plan.md:52` opens with `Which frame statement this corrects:` and names *Scope* item 3, the first acceptance row, Q1 and the *Delivers* cell. The search of round 2's finding 2, `git grep -n -i -w -e 'drop' -e 'drops' -e 'dropped' -- agentory/threads/1797542333-a-from-matching-a-line-start-places apps/desktop/role-bundle ':!*/trail/rounds/*'`, run again, printed no sentence that has the proofer name a drop. Its other lines are the history of the defect before the fix, as round 2 listed them (executed). The `remove` clause the new cell and row carry is finding 1's.

What matched: whether what worked before still works. The fix diff changes two texts of the role bundle, the title and two strings of one case, and records. It changes no code that runs (read, `git diff 31a00b5f0..451fa6326 -- ':!agentory'`).

What matched: whether the tests protect the fix. The fix diff touches two seams, the proofer's text and the form's sentence, and both reach a role session's prompt. The case at `apps/desktop/test/role-bundle-review.test.ts:582-593` asserts each whole sentence with `toContain` on the file's text with whitespace collapsed (read). A deleted or reworded sentence fails that assertion, so reading settles that the case can fail on each seam. The close's two `agentic red` runs were read as a claim and not run again.

What matched: whether the fix does what round 2's finding 1 asked for the `from` left twice. The bullet and the form's sentence name a `from` that "stands in it more than once" (read, `proofer.md:168`, `the-rule-changes.md:73`), and the probe's `fix 4` case showed that `from` not placed (executed). The `remove` case is finding 1.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, run from `<root>`, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.2." and exited 0, so no file is owed a line (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, run from `<root>`, printed no line and exited 0, so no case is owed a line (executed).

What matched: no record of the work item names the machine. `git grep -n -E '/Users/|/private/|/tmp/' -- agentory/threads/1797542333-a-from-matching-a-line-start-places`, and the same search for the user's name, matched only the pattern quoted in the confirmations of rounds 1 and 2 (executed). The fix diff names no other product: a case-insensitive search of its lines for the names of other editors, terminals and agents printed nothing (executed).

## Nits

| What differs | Location |
|---|---|
| The correction row says *Scope* item 3, the first acceptance row, Q1 and the *Delivers* cell are "each rewritten in place", but `381a2d66c` left the first acceptance row unchanged, and that row still names only a later `to` that writes an earlier file again. The row's statement stands in its place, so no reader acts on the old row. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:52` |
| The *Verified by* cell of phase 1 has the real-path run hold "the two designs of the design's first scenario" and name the later operation, while the `gaps.md` row owes a run of five designs and four findings. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/plan.md:33` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the change does what the issue's first *Done when* item asks. The issue names every operation whose `from` matches part of a line, and the change has the proofer name only the cases the frame lists. Q1 still stands open with the narrowed reading as its default, so the frame's narrowing is its own word, and this round takes it as no pass. Finding 1 bears on what the narrowed reading names. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/frame/questions.md:13` | a person, on Q1 |
| The first *Done when* item on the real path: a proofer started from the branch's bundle on a scratch repository. The row names its party as the plan's cell does. Finding 2 changes the scenario it owes. | `agentory/threads/1797542333-a-from-matching-a-line-start-places/gaps.md:7` | the orchestrator |
| The broad gate at the target. The suite is `unverified` here, and no round runs it. | the work item | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/test_tmp_placement.py`, with `<scratch>` the round's scratch directory. It holds the base's `pr-check/skills/settle/scripts/rule_changes.py` and `passages.py` from `git show origin/release/v0.10.2:...`, and a copy of `pr-check/lib`, which the branch leaves unchanged (`git diff --quiet origin/release/v0.10.2 HEAD -- pr-check/lib` exited 0) | exit 0. The scenario of `gaps.md:7` as it reads, the earlier `change` to `check: tests/a.py tests/b.py` and an added line `check: tests/a.py tests/x.py` placed first: a restating `change`, a `remove`, a `change` and the fifth design's `change`, each of `check: tests/a.py`, came back "the `from` text appears 2 times in section `S`". An earlier `change` of `tests/a.py` to `tests/a.py tests/b.py`, then a `remove` of `check: tests/a.py`: the line reads `tests/b.py`. An earlier `change` of the second sentence of a one-line paragraph, then a `remove` of the first: `Second sentence two, changed.`. The scenario of finding 2's snippet: the restating `change` gave `check: tests/a.py tests/b.py tests/c.py tests/b.py`; the `change` of `The rule.` was not placed, "not in section `S`"; the `remove` left `tests/b.py`; the `change` of `See also: notes.` was not placed, "appears 2 times"; the fifth design's `change` gave `check: tests/a.py tests/c.py tests/b.py` |
