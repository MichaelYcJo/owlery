# Inspection: 1798312224-work-merged-by-hand-reads-as-it-is

## Claims re-run

`<scratch>` is the inspector's scratch directory, which holds clones. The rows but the last two ran at `adda88f86`, or where a row says so at `a6f9fcaaf`; the commits since then change records and one line of one case. Each break but the one in `daemon-carry.ts`, written by hand and restored, was made in a clone's `apps/desktop` by `agentic mutate`, with `--tests "node scripts/test-in-electron.mjs <file> --bail 1"`; the probe ran in another clone.

| Claim | Source | Command | Result |
|---|---|---|---|
| An inspector's question whose commit a hook refused becomes a step after a merge by hand, and the kept commit goes once a commit holds the step | `trail/phases/phase-3.md`, the row of the inspection; `changelog.md` | a probe over the daemon's own chain, a real git and a `commit-msg` hook that refuses the verdict's commit: the pull request then reads as merged and a new daemon starts. Run with the refused `inspection.md` left loose, and with it put back | holds: one step with the question, "1 step for you", one commit after the merge, and then no kept file. At `a6f9fcaaf` the same probe showed the question nowhere |
| A later run that took the refused run's number settles the question | `trail/rounds/round-7.md`, the `answer:` of finding 1 | the same probe, with run 1 written `cleared` over the loose file and committed before the merge | holds: no step, no commit, and the kept file goes |
| The first judged clause, for `e96539ee7`: a case fails with the change taken out | the same | `askedBefore` put back to the count of verdicts alone; `test/unruled-questions.test.ts` | holds: red |
| The second judged clause, for `e96539ee7`: no format another program reads changes | the same | the commit's diff: what one function answers, one case and one row, and a sentence of the phase record | holds: the kept file's form and the record's stay as they were |
| The kept inspection stays until the head's record holds its step, and a step taken ends the question | `trail/phases/phase-3.md`, the breaks of the inspector's question | the look for the step taken out of `cut-stage-files.ts` `tells`, by `test/cut-stage-files.test.ts -t #2013`; the taken state not read in `inspectorQuestionIn`, by `test/unruled-questions.test.ts` | holds: both red |
| After the merge the kept commit stays until a commit of the branch holds its blocks, and a block the person ended is told no more | `trail/rounds/round-4.md`, the `answer:` of finding 1 | in `cut-stage-files.ts`, the blocks at `HEAD` not asked, and the `ended` filter taken out of `commitOf`; `test/cut-stage-files.test.ts -t #2013` | holds: both red. The first ran at `a6f9fcaaf` |
| Nothing is written while a session or a pane's stage holds the worktree | `trail/phases/phase-3.md`, the breaks of `cut-stage-files.ts` | `heldBy` taken out of `afterMerge`; the same cases | holds: red |
| The act after a merge touches no work item whose chain runs, none that is archived and none of another directory; an answer at a settle ends the step of its own question alone; Owlery's step rules once taken and not while left | `trail/phases/phase-3.md`, the breaks of `unruled-questions.ts` and `stage-rulings.ts` | six breaks, at `a6f9fcaaf`; `test/unruled-questions.test.ts` | holds: six red |
| "Mark taken" before any pass wrote the step finds it, and an answer at a settle reaches the work item's own record | `trail/phases/phase-3.md`, the breaks of `daemon-word.ts` and `daemon-settle.ts` | each call taken out; `test/daemon-unruled-questions.test.ts` | holds: both red |
| The commit `0686314e1`, which no round read, leaves its case able to fail: a press of a carry that calls `gh` before its refusal is still counted | the comment the commit adds to `apps/desktop/test/daemon-late-reversals.test.ts` | the case at HEAD, and again with a call `gh repo view` put before the refusal in `daemon-carry.ts` `carry`; `test/daemon-late-reversals.test.ts -t "is refused, with no call of gh, where the message names"` | holds: green, then red at the line the commit changed. The line leaves out `pr view` alone, and a carry calls `gh` for a repository and for an issue, never for a pull request. The same line stands on the base |
| The two judged clauses, for `0686314e1` | the same | the commit's diff | hold: it changes one assertion of one case, no behaviour of the app and no format |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The archived work item whose pull request was merged by hand and whose tracking branch was pruned reads as it is, or the window says that it does not know, with a case | the inspection of #2150 at `6c3f631f1`; the look, the hold and their words are unchanged since, and `daemon-release-close.ts` changed by #2151 in the body of the release's pull request alone | holds, as that inspection has it |
| The branch that goes on after its first part was squash-merged by hand reads as it is, or the window says that it does not know, with a case | the same, over `since-merge.ts`, `view/line.ts` and `view/merge-pull-request.ts` | holds. The commit phase 3 makes after the merge is of the records alone and is not counted |
| Excepted: an archived work item keeps "Merged" where its branch goes on, deferred 2026-12-27 04:31 KST | the inspection of #2150 | the exception stands |
| A question of a stage that a commit Owlery keeps holds, and that a merge made by hand would lose, stays with the person | `apps/desktop/src/daemon/unruled-questions.ts` `withUnruledSteps`, `cut-stage-files.ts` `keptOf`, `askedOf` and `tells`, `chain/inspector-ruling.ts`; `apps/desktop/test/daemon-unruled-questions.test.ts` | holds, for a question kept in a block and for an inspector's. That a settle does not ask the inspector's, and that a `withheld` reason, a finding and a phase's record are no step, is outside the item's words: the question stays with the person as the step, and the others ask nothing |

## Notes

No note.

```aicd
target: ab80bd64e1223dabe066b7cf8194ad24f49b354a against eb5d28e4ba02853172db6c19ddb78e5d7a4981e1
confirms: round-7#1
Verdict: cleared
```
