# Inspection: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

`<run>` below is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the audited commit. Each break was made in the clone and restored.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases on a cut judgment fail against the code before the change | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `apps/desktop/src` as the base holds it, then `<run> test/chain-judgment-cut.test.ts` | holds: 13 cases fail, S1 to S8 and S10 among them, each on a judgment asked again or a second block. The 4 that pass hold what the base did too: a judgment asked again after a reset or a rewrite, and one of only fixes that stands |
| A block found is not taken back where the commit fails | `trail/phases/phase-1.md` | `recordJudgment` made to take back the found blocks too, then the same file | holds: the case of S4 and S8 fails, and the decision with the person's word is gone |
| The head's record is read for a ruling | `trail/phases/phase-2.md` | the reading in `chain/standing.ts` made to answer that none stands, then `<run> test/chain-standing.test.ts` | holds: the case of S7 fails |
| A decision on another text of the round's record is not taken | `trail/rounds/round-1.md`, finding 2 | the comparison of the blob taken out of `closingLeft`, then `<run> test/judgment-left.test.ts` | holds: the case of that finding fails |
| The step is found after a rename through the decision found | `trail/rounds/round-2.md`, finding 1 | the decision not handed to `stepLeft`, then `<run> test/chain-judgment-cut.test.ts -t 'renamed the branch'` | holds: the case fails on a second step |
| `round-3#1`: a later judgment's step is not taken for a decision that has none | `trail/rounds/round-3.md`, finding 1 | `judgment-left.ts` as `9d9bd4fe0` holds it, then `<run> test/judgment-left.test.ts` | holds: the case fails with step 3 given for decision 1, and passes at the audited commit |
| `round-3#1`, first judged clause: a case holds the changed behaviour | `apps/desktop/test/judgment-left.test.ts` | the orchestrator, Owlery, the kind `route` and the maker each taken out of the search for the next decision, one at a time, then the same file | holds: the case of `round-3#1` fails at each |
| `round-3#1`, second judged clause: no format another program reads changes | `0539d5d28` | read of the commit | holds: it changes which id `stepLeft` gives and writes no new text |
| `stepLeft`: the step found by its first line "is its own, since the daemon writes a judgment's step after its decision and before the next judgment" | `apps/desktop/src/daemon/judgment-left.ts`, docstring of `stepLeft` | a probe: decision 1 on one text and decision 2 on another, neither with a step, then step 3 written for decision 1; `stepLeft` asked for decision 2 with its own heading | does not hold: it gives step 3, which names the other heading |
| A rewrite by hand to or from `defer` with the `heavy:` line left, or to a value the decision could not have given, is asked again | `changelog.md`, *What this does not cover* | a probe on `chain-judgment-cut.test.ts`: a cut settlement `round-1#1 defer`, rewritten to `round-1#1 fix` with its `heavy:` line left; and one past the ceiling, which offers `defer` alone, rewritten to `fix` with that line removed | does not hold: no session of the orchestrator in either, the fix pass ran, and the head holds decision 1 alone. In the first, its `heavy:` line still says that finding 1 stands open |
| The four test files of the change pass at the audited commit | `trail/rounds/round-3.md` | `<run> test/judgment-left.test.ts test/judgment-records.test.ts test/chain-standing.test.ts test/chain-judgment-cut.test.ts` | holds: 69 cases pass |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1807: the committed `decisions.md` holds one decision and one filing step for the judgment after a daemon that died in that window starts again | `record-judgment.ts#closingFound`, `#recordSettlement`, `judgment-left.ts`; the cases of S1, S2, S4, S5 and S10 | holds |
| #1807: a word a person put on the first block's step before the restart is kept | `record-judgment.ts#recordJudgment`; the cases of S3, S7 and S8 | holds |
| #660: a decision a stage wrote and did not commit is taken out or reused, so one settlement or ruling leaves one decision at the head, held by a case that ends the daemon between the write and the commit | `daemon-chain-run.ts#runSettlement`, `#runInspection`, `chain/standing.ts`; S10 ends a daemon's process with `SIGKILL` for a settlement, and S6 puts back the tree such an end leaves for a ruling | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` `## Rule changes`, both `to:` texts | They hold the sentence of `docs/architecture.md` on a block that no longer reads as the daemon writes one, which the reason below names. They follow its repair. |
| `apps/desktop/test/chain-judgment-cut.test.ts`, the opening comment | "asks nothing again, unless a person rewrote a settlement or a weighing by hand to one the judgment could not have made" has the same exception: a rewrite that leaves every finding to fix is not asked again. |

## The wording that holds

For `changelog.md`, in place of the sentence that opens "Where you change it to or from `defer`":

> Where you change it to or from `defer` and leave the `heavy:` line as it was, or change it to a value the decision could not have given, Owlery asks again and leaves your text in the record, unless your text now leaves every finding to `fix`. Then Owlery asks nothing and goes on to the fix, so take out a `heavy:` line that still names a finding as open.

For `docs/architecture.md`, after "as after a rewrite by hand that the values the judgment offers do not explain":

> , unless the rewrite leaves every finding to fix, which stands as such a judgment does

For `docs/architecture.ko.md`, after the sentence that ends "그렇게 묻습니다" on a rewrite by hand:

> 다만 고친 글이 모든 지적을 고치기로 하면 묻지 않고, 그런 판단처럼 그대로 효력이 있습니다.

For the docstring of `stepLeft`, in place of "is its own, since the daemon writes a judgment's step after its decision and before the next judgment":

> is taken for its own. A step written for an earlier decision after this one is not told apart there: where both stood without a step, it is taken for this one's

```aicd
target: a7169be79a58d61d78f263a85107da6bfd087a21 against 6e85f4bf4cc51e7e859688099ec783952e05b050
confirms: round-3#1
Verdict: withheld reason: `changelog.md` *What this does not cover* says that Owlery asks again where a person changes a cut decision to or from `defer` and leaves the `heavy:` line, or to a value it could not have given, and `docs/architecture.md:547` and `docs/architecture.ko.md:547` say the same of a block that no longer reads as the daemon writes one, but a settlement so rewritten to leave every finding to `fix` is not asked again, since `chain/settlement.ts#settlementStands` reads it as standing and `closingLeft` is never asked; and the docstring of `judgment-left.ts#stepLeft` says that the step it finds by its first line is the decision's own, since a judgment's step is written before the next judgment, but a run that finds a decision without a step writes it below later decisions, and `stepLeft` then gives it for a later decision that has none
```
