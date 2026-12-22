# Inspection: 1797936494-a-window-case-reads-before-the-window-has-settled

This is the second audit. It reads what followed f4210673e: the repair `962192b05`, the record `a7afcb100` and the merge `4dac5e257`. A row that names no commit was run at f4210673e, and no later commit touched what it stands on. `<clone>` is a clone of the branch at the row's commit in the inspector's scratch directory, and `<agentic>` the plugin's `agentic` command. `<slowed cases>` is `test/gate-line-view.test.ts test/daemon-open-pull-request.test.ts test/inspection-sheet-view.test.ts` with `-t` naming the one case of each that the two issues name. No run left a path in `git status` of a clone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new case of `apps/desktop/test/press.test.ts` is red against the code before the change. | `trail/phases/phase-1.md` *Red and mutation claims* | in `<clone>`: `<agentic> red --from 1865d6a60 --tests "node apps/desktop/scripts/test-in-electron.mjs test/press.test.ts" apps/desktop/src/renderer/press.ts` | holds: that case alone failed, at `press.test.ts:219`, with the draw run before the release |
| Three breaks of `apps/desktop/src/renderer/press.ts` turn its cases red. | the same section | in `<clone>`: the claim's `<agentic> mutate apps/desktop/src/renderer/press.ts` with its three `--replace` | holds: 3 red, 0 survived |
| Three breaks of the note of a `blur` in `apps/desktop/test/built-app-presses.ts` turn its case red. | the same section | in `<clone>`: the claim's `<agentic> mutate apps/desktop/test/built-app-presses.ts` with its three `--replace` | holds: 3 red, 0 survived |
| Each of the two waits of the hotfix case of `apps/desktop/test/daemon-open-pull-request.test.ts`, put back to its single read, turns the case red at each run, and the case with both waits passes. | `trail/phases/phase-1.md` *Red and mutation claims*, as `a7afcb100` states it | at 4dac5e257, in `<clone>`, 8 runs each of the case alone: as it stands, with the first wait put back, and with the second | holds: 8 of 8 passed as it stands; 8 of 8 red with the first break, `expected undefined to be null`; 8 of 8 red with the second, `expected undefined to deeply equal { prefix: 'owlery/' }` |
| `heldGit` holds each daemon's first read of the branches until the client has its `ready` (`962192b05`), so the case acts on states reached and on no speed. | `apps/desktop/test/daemon-open-pull-request.test.ts:98` | the runs above, and at 4dac5e257 in `<clone>`: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts` | holds: each hold is set before its daemon starts and released after `ready` arrived, and the slowed file passed |
| First judged clause of a small change, for `962192b05`: a test holds the changed behaviour. | `skills/implement/orchestration.md` *A small change* | the 8 runs of each break above | holds: each break is red at each run, where the case before the fix passed in 1 of 8 and 5 of 8 |
| Second judged clause, for `962192b05`: no format another program reads is altered. | the same subsection | `git show 962192b05` | holds: it changes one test file alone |
| The merge `4dac5e257` resolves nothing by hand and leaves this work as it was. | `git show --remerge-diff 4dac5e257` | the same, and the paths the base brought against the paths this branch changes | holds: the resolution is empty and no path is in both. The base brings `apps/desktop/src/daemon/release-merge.ts`, which this work does not call, and a longer limit for the build of `apps/desktop/test/worlds.ts#world`, whose `copy` the hotfix case uses unchanged; the runs above are at the merge |
| With the chain's stop sent later than the failed stage, the old single read gives the text #1800 quotes. | `trail/phases/phase-1.md` *The check's line and the chain's sentence* | in a clone with a 400 ms delay before `gateRun` removes the run's folder: `test/gate-line-view.test.ts` with the old read, then with the new wait | holds: the old read failed with `expected 'The check lint is running.' to contain 'The check lint failed: ...'`, and the new wait passed |
| With the hold at 1 s, a `blur` sent at the press and a release 1.2 s after it lose the click, and one 0.3 s after it does not. | `docs/architecture.md:763`; `trail/phases/phase-1.md` *The press on a sidebar line* | in a clone with `BLUR_HOLD_MS` at 1_000: the sidebar case of `test/inspection-sheet-view.test.ts` with a `blur` after the press and that hold | holds: at 1.2 s the release landed on `span.title saying "Cache the avatars"` and no click came; at 0.3 s the view opened |
| At HEAD the same order with a release 2.5 s after the `blur` draws nothing before the release and opens the view, and past the bound the message names the `blur`. | the same record, that section and *What a failed wait says of a `blur`* | the same probe at HEAD's `BLUR_HOLD_MS`, held 2.5 s and 11 s | holds: 2.5 s passed; 11 s failed with `the window heard a blur while the button was down, 11002 ms before the release` |
| A release outside the window, sent through the debugging port, reaches the page and ends the hold. | `apps/desktop/src/renderer/press.ts:20`; `docs/architecture.md:763` | the same probe with the release sent at x = -40 | holds: the page heard a `pointerup` at -40, and the held draw ran within 102 ms |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1800: what the window drew between the two changes is named | `apps/desktop/test/gate-line-view.test.ts:121`; `apps/desktop/src/daemon/daemon-gate.ts#gateRun`, which stores the failed stage and then removes the run's folder before `runGate` throws the stop's sentence | holds |
| #1800: a disagreement a person can see is judged, and filed if it should not be | `trail/phases/phase-1.md` *The check's line and the chain's sentence*, against `runGate` | holds: judged no defect, since the daemon has not decided the chain's sentence before the second message |
| #1800: the case waits for the chain's sentence, and passes in repeated runs under load | `apps/desktop/test/gate-line-view.test.ts:122`; five runs of `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs <slowed cases>` in `<clone>` | holds: 5 of 5 passed, at 1-minute loads between 7 and 21 |
| #1816: the first case waits for the state it reads | `apps/desktop/test/daemon-open-pull-request.test.ts:106` and `:117`; the same five runs, and the 8 runs at 4dac5e257 | holds: both reads wait |
| #1816: what the window does in the second is found by a probe, and the window or the case is changed to match | `apps/desktop/src/renderer/press.ts#BLUR_HOLD_MS`; the probes above | holds: a hold that ended before the release gives the issue's message, and the window's hold was lengthened. Each text of the diff that speaks of the failed run says its cause is not known. |

## Notes

No note.

```aicd
target: f4210673ea4bcb95ad5ed0fa1dc5706dba424173 against origin/release/next
Verdict: withheld reason: the crafter's mutation claim in `trail/phases/phase-1.md` *Red and mutation claims*, "2 mutants, 2 red" for `apps/desktop/test/daemon-open-pull-request.test.ts`, does not hold for its second break: with `expect(c.workItem(a.id)?.hotfix).toEqual({ prefix: PREFIX });` in place of the wait at line 110, the case "opens a ready pull request on a hotfix branch whose head holds no inspection" passed in `agentic mutate` and in 5 of 8 further runs; and the comment at line 100 of that file, that with `readyWaitMs` 0 a read of the lists with no wait meets the unread `ready` "at full speed too", is contradicted there, since the first daemon's single read passed in 1 of 8 runs and the second's in 5 of 8
```

```aicd
target: 4dac5e257f56ca8c96ce88a5121d9231b0ac1464 against origin/release/next
Verdict: cleared
```
