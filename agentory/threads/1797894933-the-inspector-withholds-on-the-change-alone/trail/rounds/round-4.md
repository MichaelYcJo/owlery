# Review round 4: 1797894933-the-inspector-withholds-on-the-change-alone

```aicd
target: 4c68e0ff1, fixes 9fcfe93aa..4c68e0ff1
```

This round verifies the fixes of round 3, reads what the fix pass wrote from the new rows of `frame/plan.md` *Judgments of the run*, and reads the resolution of the merge `4c68e0ff1`.

Finding 1 follows from the fix of round 3's finding 1, and finding 2 from the fix of round 3's finding 2. Each is the second finding of its chain. Finding 3 follows from no finding: it stands on the row that orders `withheld` before `undecided`.

## Findings

### 1. An item the work never built meets the definition of an item only a run can show, so a memo row can hold it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:124`, `apps/desktop/test/role-bundle-review.test.ts:263`, `docs/aicd.md:192`, `docs/aicd.ko.md:192`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:37`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:115`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md:65`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/changelog.md:7`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:108`, `apps/desktop/role-bundle/agents/inspector.md:124`
regression: round-3#1
```

Why it matters: an item only a run can show is now "one that no text, no code and no case that can fail holds in the tree". An item that nobody built fits that sentence word for word. The issue asks for an export button, the diff holds none, and the memo has an open row `item: The export button.` under `the person`. Step 3 then gives two answers. "An item it does not do" is a reason of ground (a), and an open row under `the person` means "the item holds". An inspector that takes the second clears a promise the change does not keep.

The sentence is also read two ways from the other side. The issue asks that a dialog opens within 200 ms, and the tree holds the dialog's code and no case that times it. One inspector says that code holds the item, and reads no row. Another says that no reading shows the time, looks for a row, and withholds where there is none.

The test should be what the item asks for, and not only what the tree lacks. The text below keeps the consequence the pass named, that an open row under `the broad gate` holds nothing of such an item.

```markdown
   An item of the issue that only a run can show is one that asks for a
   result reading cannot give, such as what a screen shows, a time or an
   outcome on a platform, where the audited commit holds all that the run
   would exercise and no case that can fail reads that result. An item that
   asks for code, a text or a case is never one: where the audited commit
   lacks it, the commit does not do the item, whatever a row says. For an
   item only a run can show, and for it alone, read the `item:`
   line of each row of the memo, the work item's `gaps.md`:
```

S2, the two `add` items of `## Rule changes` with both editions of `docs/aicd.md`, the row of *Judgments of the run*, the changelog's bullet and the pinned case state the same definition.

```aicd
verdict: fixed ac4d475b1
answer: The rule now asks two things of an item. Whether the audited commit holds all that the item asks to be built: where it does not, the commit does not do the item, whatever a row says. Where it does, whether reading or a case that can fail tells that the result asked for comes out: where neither tells, only a run can show it. The paste-ready text listed kinds of result and kinds of item, and this one lists none. A button nobody built is a reason of ground (a). A dialog built and untimed is an item only a run can show. S2, both editions of `docs/aicd.md` with their `add` items, the row of *Judgments of the run*, the changelog and the pinned case say the same. Four mutants of the definition's sentences were seen red.
```

### 2. A fix that a later fix undid gives no reason, where both findings name one place

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:91`, `apps/desktop/test/role-bundle-review.test.ts:280`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:38`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:91`
regression: round-3#2
```

Why it matters: "Where a later finding closed `fixed` changed the same place, read the place against the later one alone." The condition is that the place changed, and not that the later finding asked something in place of what the earlier one asked. Round 1 asks a guard in a function, and round 3 asks another message in the same function. The fix of round 3 drops the guard. The inspector reads the function against round 3's ask alone, and the lost guard gives no reason. A fix that the tree no longer holds is what this item reads for, and before the pass it was a reason of ground (b).

The word "place" adds a second reading, since it can be a line, a function or a file. The text comes from the snippet of round 3's finding 2, which gave the same condition.

```markdown
     rule gives the record. Where a later finding closed `fixed` asked
     something else in place of what this one asked, read that part against
     the later one, and name the later one in the row. What the later one
     left alone is still read against this one.
```

S3 and the pinned case take the same condition.

```aicd
verdict: fixed ac4d475b1
answer: The condition is now what the two findings asked, and not which place changed: the later finding is read in place of this one only for what cannot stand together with what this one asked, and the row names it. Whatever else the later fix changed is read against this one still, so a guard that a later fix dropped unasked is a reason of ground (b). S3 and the pinned case say the same. Three mutants of the sentences were seen red.
```

### 3. A question named in a `withheld` reason is asked of nobody, and the next run drops it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:121`, `apps/desktop/role-bundle/agents/inspector.md:486`, `apps/desktop/test/role-bundle-review.test.ts:308`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:36`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:48`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:483`, `apps/desktop/src/daemon/chain/standing.ts:345`, `apps/desktop/src/daemon/chain/step.ts:644`
```

Why it matters: where a ground stands and an item cannot be decided, the verdict is now `withheld`, and its reason names the item as a question. No party then takes the question. The daemon asks the orchestrator for a ruling only where the newest verdict reads `undecided`.

The next run reads the reason by the rule on a run after a `withheld` verdict. There, "a reason that is no ground" of the six "is a record note where it still holds, and no reason". A question is no ground. For the rest that run stands on the earlier section, and it reads an item of the issue again only where a commit touched it. So the ground is fixed, the item stays undecided, and the second run writes it as a record note and clears. The order between the two verdicts is right, and the question has to outlive the first of them.

```markdown
  earlier version of Owlery may give, is a record note where it still holds,
  and no reason. An item of the issue that the reason names as a question is
  read again as step 3 reads one, and is never a record note: where it still
  cannot be decided and no ground stands, the verdict is `undecided`;
```

S13 says what such a run does with a question, and the pinned case takes the sentence.

```aicd
verdict: fixed ac4d475b1
answer: The rule on a run after a `withheld` verdict now has an item that the reason names as a question read again as step 3 reads an item, and never as a record note, so the verdict is `undecided` where it still cannot be decided and no ground stands. S13, the changelog and the pinned case say the same. The sentence of step 3 and S1 that name the item in the reason stand as they were, since the question now outlives that verdict. Two mutants of the sentence were seen red.
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: a closed row holds what its closure shows, by the memo rule's own test and whichever opening it has, so a closure by a record or by a person's look has one reading, and a part it does not show is an item no closed row holds (`apps/desktop/role-bundle/agents/inspector.md:127`). The definition of such an item, which the same pass wrote above it, is finding 1.

```aicd
confirms: round-3#2
```
What holds: a claimed case that a later finding or a later phase record says was removed or merged gives no reason, and one that went unnamed still does. The part of the fix that reads a place against a later finding reaches too far, which is finding 2.

```aicd
confirms: round-3#3
```
What holds: an item holds where the audited commit does it, and one the person's answer took out is no reason. Step 1 opens the frame for the answer. S1, ground (a), the template and both editions of `docs/aicd.md` agree.

```aicd
confirms: round-3#4
```
What holds: the sentences of one file take one row, and a sentence that does not hold takes its own. The rule on `cleared` and the form follow step 3.

```aicd
confirms: round-3#5
```
What holds: both editions say that no party reads a record note after the verdict, and that the settler reads the item and the open row themselves. The second ground holds its two missing parts. The nit's row stands in `## Removes`.

What matched: whether the change does what the issue asks. The six grounds, the four openings and the record notes stand as round 3 read them. The three findings are cases where the new text gives two answers, or lets a reason go.

What matched: whether what worked before still works. The merge's resolution keeps each paragraph of both sides once, in both editions, and changes none. The merge touched no file of the bundle beside it. The merge commit also rewrote the row of `frame/plan.md` that said H1 names a reader of the notes, which now says what H1 says. #1795's paragraph on the named check and this work's paragraphs do not contradict each other: `Broad gate` runs before the inspection whatever `Test runner` holds, so "the gate has passed before the inspector starts" stays true where a check is named, and it is the pull request check alone that then asks for no gate record.

What matched: whether the tests protect the change. The pinned cases hold each sentence the pass wrote, and the sentences findings 1 to 3 change are among them.

The record notes as no complete list: the definition, the form, H1, S10 and the changelog say it alike, and S20 compares only what such a list can bear.

An open row under `the broad gate`: an item that a case holds is held by the tree and needs no row, and an item no case holds is a reason of ground (a) unless another row holds it. The row itself gives no reason of ground (d) in either. So no item falls in no reading through that opening. The two readings that exist come from the definition of the item, which is finding 1.

The passages the pass took out: no rule left with them.

- The list of where a ground is located: each ground names its place, and ground (b) gained "outside the work item's directory".
- The paragraph on who acts after the verdict: H1 and `docs/aicd.md` hold it. The two parts that bind the inspector stay, that a missing step withholds nothing and that a decision's reasons are not judged again.
- The sentence that a row no longer open is read by the memo rule alone: that rule's last paragraph says when such a row is read, and names the exceptions the sentence left out.
- The clause that a pane's chain command writes no step: it gave a reason and no rule.

Sizes: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so there is no file to judge.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether two inspector sessions reach one result | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the orchestrator, by the run of S20 |
| The suite and the repository-wide lint at the merged tree | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the broad run |
| The typecheck and `scripts/documents-check.mjs` at the merged tree, and the mutants the closes name, which this round did not run | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/trail/rounds/round-3.md` | the broad run for the first two, and nobody for the mutants |

## Probes

| Command | Result |
|---|---|
| `paras.py`, a script of the round's scratch directory that looks for each line either parent of `4c68e0ff1` added to `docs/aicd.md` and `docs/aicd.ko.md` since their merge base | Each stands in the merge. |
| `items.py`, a script of the round's scratch directory that counts each `to` of `## Rule changes` in its document at the target, white space aside | Each stands once in its document. |
