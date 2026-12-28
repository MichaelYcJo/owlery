# Inspection: 1798364834-a-kept-directory-is-let-go-from-the-window

## Claims re-run

`<scratch>` is the inspector's scratch directory, which holds a clone at `202658d96`. After that commit the branch changed `changelog.md` and `trail/gate.md` alone. The probe there bundles `apps/desktop/src/daemon/kept-row-act.ts`, `settle-removal.ts`, `release-settle.ts` and the window's words with esbuild, and drives them over repositories git made. `<scratch>/probe/t.sh` builds and runs it, and `<scratch>/probe/l.sh` runs `node scripts/test-in-electron.mjs "$@" --bail 1` in the clone's `apps/desktop`. Each break was written and restored in the clone by `agentic mutate`.

| Claim | Source | Command | Result |
|---|---|---|---|
| S1, S2, S9 to S11, S13, S14: each row a merged directory is kept for ends by its press, one commit each, and the settle then removes the directory in the same run | `trail/phases/phase-1.md` to `trail/phases/phase-3.md` | `<scratch>/probe/t.sh`, one directory with a step, a question, a stage's question, two memo rows and two open phases | holds: six rows ended in six commits, then the settle's, no stage's question without a ruling after them, and a clean checkout |
| S3 and S12: a press is refused with nothing written on a blocked plan, on another branch at the same commit, for a row that ended and for an answer with no words | `trail/phases/phase-1.md` *Mutations*, `trail/phases/phase-3.md` *Mutations* | the same probe, and the breaks `plan.branch !== person.branch \|\| ` and `if (plan.blocked !== null) return plan.blocked;` of `kept-row-act.ts` | holds: each refused at HEAD, and both breaks red at the refusal they name |
| A record edited while a commit's hook runs stands as it was saved, and an unedited one is put back | `trail/phases/phase-2.md` *Mutations*; `changelog.md` | the same probe, and the two breaks of `if (stands === after) put(before);` in `record-in-checkout.ts` | holds: both red |
| S6: a branch's own work offers no press of this work and says what ends it, and so do an unread record and memo | `trail/phases/phase-1.md` *Mutations* | the same probe, and the break `owns === null && ends !== undefined` of `settle-removal.ts` | holds: red |
| A person's answer at a settle is the ruling of a stage's question | `trail/phases/phase-2.md` *Mutations* | the same probe, with the `answered` questions taken out of `chain/stage-rulings.ts` | holds: red |
| A plan's row that ends before its Status cell is written whole | `trail/phases/phase-3.md` *Mutations* | `agentic mutate` of `"  \|".repeat(row.lacks)` in `plan-parts.ts`, by `test/plan-parts.test.ts` | holds: red |
| S16: the record's text stands in a fence of the draft | `trail/phases/phase-3.md` *Mutations* | `agentic mutate` of `fenced(held, "text")` in `kept-row-draft.ts`, by `test/kept-row-draft.test.ts` | holds: red |
| The view's two sentences name the commit the dialog reads, and a step that files no issue has none | `trail/rounds/round-1.md`, the `answer:` of finding 1; `trail/phases/phase-1.md` *Mutations* | `agentic mutate` of `view/decisions.ts` and `view/questions.ts`, by `test/view-decisions.test.ts` and `test/view-questions.test.ts` | holds: three breaks, three red |
| The carry of a question and of the plan's open phases through the machine's own `gh`, then the settle | `gaps.md`, row 5 | the run's `evidence.log` and its driver, read and not run again | holds: every point, no write by `gh`, and issue #2023 the same before and after. The diff of `apps/` and `docs/` since that commit is three sentences, their cases and the documents that state them |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The settle's plan offers, at each directory it keeps for such a step or question, the act that ends it: the step is taken, the question is ruled or goes to an issue | `apps/desktop/src/daemon/kept-row-ends.ts` `stepEnds`, `questionEnds`, `askEnds`, `memoRowEnds` and `planEnds`; `apps/desktop/src/renderer/settle.ts` `rowElement` | holds, for the plan a person has open in the window. The settle the daemon starts for a release has no person at it. Its pull request names "Settle the records…", and #2006 holds its line |
| The settle then removes the directory in the same run | `apps/desktop/src/daemon/settle-removal.ts` `planSettle` and `settleRecords` | holds: the dialog reads the plan again after each act, and the next press of "Settle" removes the directory |
| A directory kept for a reason only the records can end says so | `untilMended`, `untilRead` and `untilMerged` of `apps/desktop/src/daemon/kept-row-ends.ts` | holds: in the dialog, the settle command and the pull request of a release |
| The issue's first comment: the row of a stage's question does not say what ends it | `askEnds`, and *Records are committed to the repository* of `docs/architecture.md` | holds: the row has two presses, and the advice to remove the directory by hand is gone from both editions |
| The issue's second comment: no text says who closes the row of a later part that is given up | *4. The closing memo* of `apps/desktop/role-bundle/skills/implement/SKILL.md`, *The record blocks* of `docs/aicd.md` | holds: the person, at a settle, by their words or by a carry |

## Notes

No note.

```aicd
target: 405ea99597a2babe7ea8accbf45b3cf3e4c5d627 against 4058b0d7d8354b7518f63a9f8895b97c738197ab
Verdict: cleared
```
