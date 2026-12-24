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
| `stepLeft` takes the first step with the first line for the decision's own, and a step written late for an earlier decision is not told apart there | `apps/desktop/src/daemon/judgment-left.ts`, docstring of `stepLeft` | read of the docstring against the function, whose code stands as the last inspection's probe ran it | holds |
| A rewrite by hand that leaves every finding to `fix` is not asked again, and each other one the sentence names is | `changelog.md`, *What this does not cover*, `docs/architecture.md`, `docs/architecture.ko.md` | read against `chain/settlement.ts#settlementStands`, `judgment-left.ts#closingLeft` and `chain/should-weighing.ts#weighingsOf`, whose code stands as the last inspection's probe ran it | holds |
| After a decision that leaves every finding to fix, "the fix pass comes next, and the commit of that pass's record carries the decision" | `docs/architecture.md:547`, `docs/architecture.ko.md:547` | a probe on `chain-judgment-cut.test.ts`: a work item whose routing names a framer and whose head holds a design, a weighing `round-1#1 fix` cut, then the chain run again | does not hold: the orchestrator's judgment on the fold came next, in a session of its own, and its commit, "chore: record the orchestrator's judgment after round 1", was the first to carry `decisions.md`. The fix pass followed |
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
| `frame/design.md` `## Rule changes`, both `to:` texts | They hold the sentence of `docs/architecture.md` on what comes after a decision that leaves every finding to fix, which the reason below names. They follow its repair. |

## The wording that holds

For `docs/architecture.md`, in place of "so it stands as the worktree holds it: the fix pass comes next, and the commit of that pass's record carries the decision":

> so it stands as the worktree holds it: the chain goes on to what the round owes next, the fix pass or a judgment that comes before it, and the next commit that carries `decisions.md` carries the decision

For `docs/architecture.ko.md`, in place of "그래서 바로 수정 단계가 이어지고, 그 단계의 기록을 담는 커밋이 결정도 함께 싣습니다.":

> 그래서 체인은 그 회차가 다음으로 빚진 일, 곧 수정 단계나 그보다 앞서는 판단으로 이어 가고, `decisions.md`를 담는 다음 커밋이 결정도 함께 싣습니다.

For `changelog.md`, in place of "Then Owlery asks nothing and goes on to the fix, so":

> Then Owlery does not ask for the decision again and goes on from your text, so

```aicd
target: a7169be79a58d61d78f263a85107da6bfd087a21 against 6e85f4bf4cc51e7e859688099ec783952e05b050
confirms: round-3#1
Verdict: withheld reason: `changelog.md` *What this does not cover* says that Owlery asks again where a person changes a cut decision to or from `defer` and leaves the `heavy:` line, or to a value it could not have given, and `docs/architecture.md:547` and `docs/architecture.ko.md:547` say the same of a block that no longer reads as the daemon writes one, but a settlement so rewritten to leave every finding to `fix` is not asked again, since `chain/settlement.ts#settlementStands` reads it as standing and `closingLeft` is never asked; and the docstring of `judgment-left.ts#stepLeft` says that the step it finds by its first line is the decision's own, since a judgment's step is written before the next judgment, but a run that finds a decision without a step writes it below later decisions, and `stepLeft` then gives it for a later decision that has none
```

```aicd
target: bdee27e401ab279c87a6fca177452d83dce08900 against a24fc3d27e365f309d6684059c7b0e552e626553
Verdict: withheld reason: `docs/architecture.md:547` and `docs/architecture.ko.md:547` say that after a settlement or a weighing that leaves every finding to fix the fix pass comes next and the commit of that pass's record carries the decision, and `changelog.md` *What this does not cover* says that Owlery then asks nothing and goes on to the fix, but where the routing names a framer and the head holds a design `chain/step.ts#gateBefore` owes the orchestrator's fold first, and from round 2 on it can owe the judgment of convergence, each of which starts a session and commits `decisions.md` before the fix pass
```
