# Review round 2: 1797894933-the-inspector-withholds-on-the-change-alone

```aicd
target: a1a4e6fc5, fixes 8abcbb493..a1a4e6fc5
```

This is the verifying round over the fixes of round 1. The base moved to 6ec1da435 and the branch has not merged it. Phase 2 of `frame/plan.md` is not built.

## Findings

### 1. Two closed rows excuse each other, so a part of an item that neither closure shows clears the inspection

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/test/role-bundle-review.test.ts:184`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:44`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:96`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:116`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md:24`
evidence: executed `git grep -n -E 'no other row of the memo|another row (names|holds)|다른 행이 closing memo에' a1a4e6fc5 -- apps docs agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone`; read `apps/desktop/role-bundle/agents/inspector.md:317`
regression: round-1#1
```

Why it matters: the unit is the bullet on a row named as closed, which the fix of round 1's finding 1 rewrote. A closure that does not show a part is now a reason only where "no other row of the memo at the audited commit names that part". The condition asks whether another row names the part, and not whether that row leaves it open or shows it.

The gap the crafter names is real, and it needs no unusual memo. The split round 1 described reaches it when the old row keeps its item:

- Row 1, `item: The menu and the dialog.`, is closed by a run that showed the menu.
- Row 5, `item: The dialog.`, is added open, and is later closed with `closure: done by the orchestrator`.

Row 5 shows nothing of the dialog, and row 1 names the dialog, so row 5 gives no reason. Row 1 does not show the dialog, and row 5 names it, so row 1 gives none either. The dialog goes out as verified and the inspection clears. Before the fix, row 5 was a `withheld` reason. It makes no difference whether a round already read row 1: its item still names the dialog.

The frame says the same as the build. S9 has the condition, and then says that "each part keeps a reader", because a line of the prompt names a row closed since. The inspector does read that row, but the condition takes away what it may conclude. The defect came from the snippet of round 1's own finding 1, which the fold took into S9 and the fix applied.

A part is held by another row in two ways only: the row is open and names it, or the row is closed and its closure shows it. The text below says that. It keeps every case the present condition was written for, since a split part stands open or is closed by what shows it. The second bullet's condition takes the same words, so that both bullets ask one question.

```markdown
  no reason. Where what you read does not show a part of the row's item, and
  no other row of the memo holds that part, it is a `withheld` reason, naming
  the row's id and what the run, the record or the words do show.

  `target:` names. Where the line no longer names a part it named there, and
  no other row of the memo holds that part, it is a `withheld` reason, naming
  the row's id and what it left out. Where the line names as much or more, or
  another row holds what it left out, it gives no reason.

Another row holds a part, for the two rules above, where at the audited
commit the row is open and its `item:` names the part, or the row is closed
and its closure, read as a row named as closed is read, shows the part. A
closed row that names the part and does not show it holds nothing. You read
a closed row for this whether or not a line of your prompt names it.
```

The first two blocks replace the ends of the two bullets, and the last paragraph stands below the list. The sentence that opens "Where no line of your prompt says that the memo does not read" gets this reading as a second exception beside the open row. The command above prints the other statements the fix owes: S9, the two items of `## Rule changes`, the `chosen` row at `frame/plan.md:24`, both editions of `docs/aicd.md`, and the pinned case with its title. It also prints round 1's record, which stands. The search is a sample, since a statement in other words escapes it.

```aicd
verdict: fixed 4c602da7b
answer: Both bullets ask whether another row holds the part, and one paragraph below the list says what holding is, as S9 states it: an open row whose item names the part, or a closed row whose own closure shows it. It adds to the round's text that a third row changes nothing of what a closed row holds, that a reason also names the id of a closed row that names the part and does not show it, and that two closed rows which each name a part neither shows do not excuse each other. The reading of a closed row for this is the second exception to not reading a row again. The pinned case with its title, both editions of `docs/aicd.md` and the second open row of `gaps.md` follow. Each of four breaks turns the pinned case red: `holds` put back to `names` in each bullet, the closure that has to show the part taken out, and the sentence on a closed row that holds nothing taken out; so does taking out the second exception. The command of `evidence:`, run again at `4c602da7b`, prints the changed texts, S9, the items of `## Rule changes` and the row of `frame/plan.md`, which state the new condition, and the records of rounds 1 and 2, which stand as what each round found.
location: `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/test/role-bundle-review.test.ts:184`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md:8`
```

### 2. The closure the bundle shows as its example is still read two ways

```aicd
severity: should
kind: frame gap
location: `apps/desktop/role-bundle/agents/inspector.md:319`, `apps/desktop/role-bundle/skills/implement/SKILL.md:464`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:44`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md:25`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:319`, `apps/desktop/role-bundle/skills/implement/SKILL.md:464`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md:25`
reopens: round-1#2
```

Why it matters: the close does not hold for the closure the finding stood on. The definition now has a rule for a closure that names no command and no record, and that much is settled: the missing name is no reason, and the inspector reads the words. The rule then sorts words that say "what was seen or run" from words that say who answered or that the item is done. The example's row is `item: How the gates render in a TUI.` with `closure: seen on screen, session of 2026-08-25`. One inspector reads that the rendering was seen on a screen, and clears. Another reads that the words say it was looked at and never say what was seen, and withholds.

The `chosen` row at `frame/plan.md:25` holds both readings. Its failure scenario says "a closure that says a person saw the item clears on its word". Its verdict says "words that do not say what was seen or run still withhold". The close leaves the example as it was, so the definition names a person's look at a screen as its case, and the bundle shows that case in words the rule does not sort. Issue #1792's branch replaces the example by a run, which removes the example and not the question: S9 keeps the rule for a row closed by hand, and S20 asks two sessions for one result on such a row.

```text
The choice the frame leaves open: whether a closure that says a person looked at the
item, and does not say what the look showed, shows the item. Either the statement
that the item was seen is enough, or the closure states the result of the look, such
as what the gates rendered as. The definition then says which, with one closure that
shows its item and one that does not, and the example in `skills/implement/SKILL.md`
is a closure that shows its item under that choice.
```

```aicd
verdict: fixed 4c602da7b
answer: The definition takes the choice S9 now makes: words that say the item was seen, answered or done show no part of it, and a closure that says a person looked shows a part only where its words say what the look showed of that part. It gives, for the item on how the gates render, one closure that shows it and `seen on screen, session of 2026-08-25` as one that does not. Each of three breaks turns the pinned case red: `seen` taken out of the words that show nothing, the condition on a look taken out, and the closure that does not show its item taken out. The example in `apps/desktop/role-bundle/skills/implement/SKILL.md` still reads `seen on screen, session of 2026-08-25`: the merge of issue #1792's work replaces it, and phase 2's *Verified by* cell checks that it did.
location: `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/test/role-bundle-review.test.ts:184`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md:8`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a row split as the bundle asks gives no reason, in both of the ways round 1 named, since the part left out stands open in another row (`apps/desktop/role-bundle/agents/inspector.md:325` and `:333`). The command of its `evidence:` line, run again at the target, prints no statement of the old test that a reader acts on. The fix's condition reaches too far, which is finding 1 of this round.

```aicd
confirms: round-1#3
```
What holds: the case with two round records stands at `apps/desktop/test/chain-command-inspection-reads.test.ts:149`. The break round 1 named, run again, turns it red on the line that names `unverified: 1` beside `unverified: 2`. The same break of the two other places in `apps/desktop/src/daemon/stage-records.ts` that take the last round turns it red too, each at an assertion of its own.

What matched: whether the change does what the issue asks, for the part phase 1 builds. The fixes change no code of the daemon, so what round 1 read of the issue's third *Done when* item is carried, and the case that holds it passed in this round's baseline.

What matched: whether what worked before still works. The range changes one definition, two test files, the two editions of `docs/aicd.md` and the work item's records.

What matched: whether the tests protect the change. The range adds no code and moves no seam. The texts it changes are pinned by the case at `apps/desktop/test/role-bundle-review.test.ts:184`.

Sizes: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so there is no file to judge.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

## Nits

| What differs | Location |
|---|---|
| The build adds two test files to the `check:` line of the rule that opens "The inspection's prompt names what no round read", in both editions, and no item of the section states that change. | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's first and second *Done when* items, and the items of `## Rule changes` that phase 2 writes, beyond that each reads in its grammar and that each `from` stands once in its document at the target and at the moved base | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md` *Phases* | the proofer of the round after phase 2 |
| Whether an inspector session follows the paragraph, since a round starts no agent | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the orchestrator, by the run of S20 |
| How the branch stands on the moved base, which it has not merged | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md` *Overlap with the release* | the proofer of the round after phase 2's merge of the base |
| The suite, the repository-wide lint, the typecheck and the documents' check at the target | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/stage-records.ts`, `standing.rounds.at(0)` for `.at(-1)` in `memoRowsUnread`, in `roundsUnread` and in `recordVerdict`, one at a time, over `test/chain-command-inspection-reads.test.ts` and `test/role-bundle-review.test.ts` | The baseline passed. The three mutants are red, each in the case with two round records. |
| `test_tmp_items.py`, which reads the items of `## Rule changes` with `pr-check/lib/items.py` and looks for each `from` and `to` in its document at the framer's commit, at the target and at 6ec1da435 | The section reads as 11 items with no error. Each `to` of phase 1's five items stands in its document at the target, and none of phase 2's does. Each `from` of the nine `change` items stands once in its document at the framer's commit and at the moved base. |
