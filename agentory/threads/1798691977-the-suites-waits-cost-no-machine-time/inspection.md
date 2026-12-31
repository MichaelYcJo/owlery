# Inspection: 1798691977-the-suites-waits-cost-no-machine-time

This inspection covers phases 1 and 2, #2221. The runs stood in a clone of `dbc9903ee`, one break at a time in `apps/desktop`; those of a file that starts a daemon took one turn of the launcher. After that commit come the gate's record and the row of `gaps.md` it closes. The slowed runs were read and not taken again.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the steps, of the rest and of the bounds pass as they stand | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `node scripts/test-in-electron.mjs test/chain-run-steps.test.ts test/waits-calls.test.ts test/chain-run-bounds.test.ts` | holds: 26 passed |
| One bound over the whole wait is red | `trail/phases/phase-1.md`, the breaks of `chain-stages.ts` | `acrossSteps` that sees no step, over `chain-run-steps.test.ts` | holds: 4 of 6 red, for both clients, `chainEnds` and `untilStored` |
| A bound the caller names holds for the whole wait, and the message names the chain waited for | `trail/phases/phase-1.md`, the breaks of `chain-run.ts`, whose lines stand in `chain-stages.ts#listWaits` now | A named bound counted anew at each step, then the waited chain left out of the message, over `chain-run-steps.test.ts` | holds: 1 red, then 2 red |
| The rest after a read is red where it is none, where it runs past the bound, and where a step loses it | `trail/phases/phase-2.md`, the breaks of `waits.ts` and of the seam to `acrossSteps` | One break at a time, over `waits-calls.test.ts` with `-t "the rest of a wait"` | holds: 3, 1 and 1 red, the last with 0.5 ms between two reads where 159 ms are owed |
| A chain longer than one bound passes under one wait, with a client and with none | `trail/rounds/round-1.md` finding 1 and its close | `STATE_MS` at 2 s and the case's limit at 60 s, over two cases of `chain-no-request.test.ts` and "goes on with no client connected" of `chain-start.test.ts`, as they stand and with `acrossSteps` that sees no step | holds: 3 pass, and all 3 run out at 2 s with no step seen |
| No direct call of `until` that is left spans more than one stage | `trail/rounds/round-1.md`, the close of finding 1 | The stages the daemon begins under each direct call noted, over `chain-start-beside`, `chain-session-records`, `daemon-merge-pass-left`, `chain-judgment-cut`, `chain-word-during-build` and `daemon-prerequisites` | holds for these, a sample: of 86 calls, 74 saw no stage begin, 11 saw one, and `chain-word-during-build.test.ts:334` once saw two, where the count takes in the daemon of the loop's turn before, as that close says |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: no call of `c.chain` gives one bound to a whole chain, a wait that runs out names the step that did not come, and no limit is raised | `apps/desktop/test/chain-stages.ts#listWaits` and `#acrossSteps`, `apps/desktop/test/chain-run.ts#client`, with the breaks above | holds: the one call that names a bound is `chain-run-bounds.test.ts:78`, whose fact is that bound. The message names the last step, after which nothing came. `STATE_MS` and `CASE_MS` stand as they were, and no line the change adds under `apps/desktop/test` raises a limit |
| *Done when* 2, the nine files of item 2 | The nine files at HEAD, their waits through the client and their direct calls of `until` | holds: the waits over several stages go through the client or `untilStored`, and each direct call left waits for what one stage or none brings |
| *Done when* 2, the five files of item 3 | `apps/desktop/test/waits.ts#polled`, `REST_RATIO` | holds: each of their waits goes through `until`, which rests four times as long as the read held the thread |
| *Done when* 3: the 48 files pass slowed beside other work | `gaps.md` row 2, `frame/questions.md` Q2, and the cases `40f56259c` and `9364addb3` split or shorten | holds: no wait gave up in eleven parts, and the six cases that came to their own limit of 60 s have shorter chains and passed slowed after it. Each fact they held stands in a case of the same file |
| What this pull request leaves: the order of the suite's runs, #2223 | `routing.md`, *Judgments of the run* of `frame/plan.md` | holds: no file of `apps/desktop/scripts` changed, and neither `changelog.md` nor `docs/testing.md` promises what #2223 asks |
| The title's `test:` | `git diff --name-only` from the base | holds: no path outside `apps/desktop/test`, `docs/testing.md`, its Korean edition and the work item's directory |
| `docs/testing.md` and `docs/testing.ko.md`, on the rest of a wait and on a wait over a course of stages | `waits.ts`, `chain-stages.ts`, `chain-run.ts`, `daemon-run.ts` | holds, and the two say the same |
| `changelog.md`, as a promise to whoever writes a test | The waits at HEAD, `trail/phases/phase-2.md` *Before and after*, `frame/questions.md` Q2 | holds: what a step is, which waits count it, what a named bound does, and what a longer rest can miss |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` row 1, that the suite over each test file that reads a changed helper is closed by the gate | `trail/gate.md` names 18 test files the run skipped whole, which a person runs. The row does not name them |

```aicd
target: 7d3941142ab17c3786a1b10399fefe8bcdf6893d against ae2677538994053b57f936d803ceeafbc6b9350e
Verdict: cleared
```
