# Inspection: 1798062725-three-cases-hold-under-load

`<clone>` is a clone of the audited commit in the inspector's scratch directory, outside the repository. Each command ran in `<clone>/apps/desktop` with `OWLERY_BACKGROUND=1`. `<run>` stands for `node scripts/test-in-electron.mjs`. Each probe changed files of the clone alone, which were put back after it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Close of round 1's finding 1: where every read of the milestone drops the plan of the version typed, the kept plan's case fails | `trail/rounds/round-1.md`, `answer:` of finding 1 | `agentic mutate apps/desktop/src/renderer/release-dialog.ts`, the comparison of the releases given `held.releases` whole, over `<run> test/release-dialog.test.ts` | holds: that case alone failed, with `expected 2 to be 1` |
| The same close: the setup's late call changes nothing in the case | the same `answer:` | the setup's plan's list of the milestones held in the stand-in until the first count was taken, over `<run> test/release-dialog.test.ts` | holds: the case at the base failed with `expected 16 to be 15`, and the case at HEAD passed |
| The same close: the replaced count handled two things, a drop at either draw and the setup's late call | the same `answer:` | `agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace 'if (setupRequest === undefined && issues' 'if (issues'` over `<run> test/release-dialog.test.ts`, with that test file as the base holds it and as HEAD holds it, three times each | does not hold: it handled a third. With the dialog asking the setup's plan again at each draw, the case at the base failed each time (`expected 60 to be 53`, `expected 61 to be 53`, `expected 60 to be 54`), and every case of the file at HEAD passed each time. `git grep -n "planRelease\|releasePlan" -- apps/desktop/test` names no other test file that reads what the window asks |
| First judged clause, over `5791b73a4`: a case fails with the change taken out | `apps/desktop/test/release-dialog.test.ts:241-258` | the first row's run | holds for the plan of the version typed. The third row says what the changed case no longer holds |
| Second judged clause, over `5791b73a4`: no format another program reads changes | `apps/desktop/test/release-dialog.test.ts` | `git show 5791b73a4` | holds: one test file |
| #1772's failure comes at will where the second pull request's comparison is late, and the changed case passes there | `trail/phases/phase-1.md`, row F3 | that comparison answered 4 s late, over `<run> test/daemon-bring-up.test.ts -t '\(A8\)'` | holds: the case at the base ran out its 30 s wait for the hold, and the case at HEAD passed |
| #1707's last comment: A10 failed where the second pull request is read after the hold was stored, and passes now | `trail/phases/phase-1.md`, row F5 | the second pull request's view held until the hold was stored, over `<run> test/watch-merge.test.ts -t 'asks no merge where the hold is stored while GitHub answers'` | holds: the case at the base failed on the comparison it asked for, and the case at HEAD passed |
| The new A10 case fails where the second judgment takes no release's hold | `trail/phases/phase-1.md`, claim 1 | `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts`, `releaseHold: null` in the second `mergeOwed`, over the case | holds: red, with the sentence of the base's tip among what was said |
| The names' case fails for a wrong list on either side | `trail/phases/phase-1.md`, claims 2 and 3 | `agentic mutate` of `record-names.ts` (`trail/refusals.md` taken out, `/` let into the middle part, the end of the pattern let go) and of `chain_check.py` (`/` let into the name), over the case | holds: four of four red |
| The end-to-end case fails for a wrong arm of the daemon | `trail/phases/phase-1.md`, claim 4 | `agentic mutate` of `apps/desktop/src/daemon/chain/step.ts` (the gate's arm that takes no closing record, the inspection's arm that takes every path), over the case | holds: two of two red |
| The snapshot's cleanup fails without its catch | `trail/phases/phase-1.md`, claim 7 | `agentic mutate` of the catch in `apps/desktop/test/worktree-snapshot.test.ts` over the file | holds: red, `kill ESRCH` |
| The files' cases write nothing into the tree | the diff | `<run>` over each of the five files alone, then `git status --porcelain` | holds: nothing listed. Four files passed. `release-dialog.test.ts` failed once before its first case, as the app's window did not load its page within the bound at a 1-minute load near 40, and passed in the later unbroken runs and in the broad run |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1707: the case waits for the setup's plan before it types and counts, and its comment says which calls it counts | `apps/desktop/test/release-dialog.test.ts:241-258` | holds in another form: the count is of the asks for the version typed, which the setup's plan cannot change, so no wait is owed. The comment says what is counted |
| #1707, last comment: the case A10 of #1739 | `apps/desktop/test/watch-merge.test.ts:559`, `apps/desktop/test/watch-merge.test.ts:582` | holds: no assertion of A10 stands on when the second pull request is read, and a case whose order the stand-in fixes holds the fact |
| #1772: what the case waits on under load is named | `frame/grounding.md` F3, `apps/desktop/src/daemon/base-bring-up.ts:123` | holds: a hold that ends when the first chain stops |
| #1772: the case reads its state without a wait a loaded machine runs past, and a run under load shows it | `apps/desktop/test/daemon-bring-up.test.ts:648` | holds: the gate cannot end before the hold is read. The late answer gives the issue's own failure at each run, which a loaded run gives now and then, so it shows more than the run asked for. A run under load came about too: the file passed, 27 of 27, beside other sessions' runs, and the 1-minute load read just after it was 40.83 on 12 cores |
| #1808: what the case spends its time on is named by a measure | `frame/grounding.md` F7 | holds |
| #1808: the same facts in a time that leaves the limit room | `apps/desktop/test/inspection-state.test.ts:577`, `apps/desktop/test/inspection-state.test.ts:590` | holds: 0.3 s and 3.6 s in a run beside others, under a limit of 60 s. The two lists are held at each name by calls, each arm end to end, and the check's own lapse at the names by `apps/desktop/test/pr-check-records.test.ts:513` but for `pr.ko.md.txt`, which the names' case holds |
| The release note, `changelog.md` | the issue body of #1808, `frame/grounding.md` F7 | does not hold in one sentence: "Each case took for granted an order that load can turn round." #1808's case took no order for granted. It ran out its 60 s, on about 1,500 processes started one after another |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md:1`, "Each took for granted an order in which calls or processes end" | the same as the changelog's sentence: #1808's case ran out its time and took no order for granted |
| `changelog.md:3`, "three cases of the desktop app's suite, and one more that a comment of #1707 names" | the note's last bullet is a fifth, the snapshot's cleanup, which failed once on 2026-12-24 by `frame/grounding.md` F9 |
| `changelog.md:8`, "One asks both about each name in one call" | the check is asked about all the names in one start of its script, and the daemon's function is called once for each name |

One order stays open in the kept plan's case, and its comment names it: a timed read of the release's close drops the plan. The first such read comes two minutes after the daemon starts, and the whole file ran in about 13 s. Issue #1928 holds the product's defect, so it is no reason here.

```aicd
target: 04ad71796ff8b4a5d7815d95540d3c0befdded82 against 5bd26c99701cc7598ec60cc69e5f4fd9e4b3dec4
Verdict: withheld reason: (1) round-1#1, the fix pass's close: its answer says the replaced count of `apps/desktop/test/release-dialog.test.ts` handled two things, and it handled a third, that the dialog asks the setup's plan once at an opening (`apps/desktop/src/renderer/release-dialog.ts:184`); with that guard taken out the case at the base fails and every case of the file at HEAD passes, so the case also has to count the asks for `0.8.0` as one; (2) `changelog.md:3` says "Each case took for granted an order that load can turn round", and #1808's case took none, it ran out its 60 s
```
