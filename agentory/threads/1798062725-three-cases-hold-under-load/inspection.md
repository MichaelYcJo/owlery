# Inspection: 1798062725-three-cases-hold-under-load

The tables are of the audit at `dcd3aa74f`, which read the whole change again, since a round's record changed after the first verdict. `<clone>` is a clone of that commit in the inspector's scratch directory, outside the repository. Each command ran in `<clone>/apps/desktop` with `OWLERY_BACKGROUND=1`. `<run>` stands for `node scripts/test-in-electron.mjs`. Each probe changed files of the clone alone, which were put back after it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Close of round 1's finding 1: where every read of the milestone drops the plan of the version typed, the kept plan's case fails | `trail/rounds/round-1.md`, `answer:` of finding 1 | `agentic mutate apps/desktop/src/renderer/release-dialog.ts`, the comparison of the releases given `held.releases` whole, over `<run> test/release-dialog.test.ts` | holds: that case alone failed, on the count of `0.9.0` |
| The same close: the dialog asks the setup's plan once at an opening, which the replaced count held | the same `answer:` | the same command with the guard on `setupRequest` taken out, over the test file as HEAD holds it and as the base holds it | holds: that case alone failed at HEAD, on the count of `0.8.0`, and the base's case fails too |
| The same close: the setup's late call changes nothing in the case | the same `answer:` | the setup's plan's list of the milestones held in the stand-in until the plan of the version typed was read, over `<run> test/release-dialog.test.ts` | holds: the case at the base failed with `expected 15 to be 14`, and the case at HEAD passed |
| The same close: the break of `handOver` that takes out `handing !== undefined` passes under the file as HEAD and as the base hold it | the same `answer:`, and `gaps.md` *Not done* | the same command with that guard taken out, over both | holds: every case passed under both, and #1928 names it |
| First judged clause, over `5791b73a4` and `cd81d6154`: a case fails with the change taken out | `apps/desktop/test/release-dialog.test.ts:257` | the runs of the first three rows | holds: the changed case fails under each break, and the base's case fails where the setup's call is late |
| Second judged clause, over the same commits: no format another program reads changes | `apps/desktop/test/release-dialog.test.ts` | `git show 5791b73a4 cd81d6154` | holds: one test file |
| #1772's failure comes at will where the second pull request's comparison is late, and the changed case passes there | `trail/phases/phase-1.md`, row F3 | that comparison answered 4 s late, over `<run> test/daemon-bring-up.test.ts -t '\(A8\)'` | holds: the case at the base ran out its 30 s wait for the hold, and the case at HEAD passed |
| #1707's last comment: A10 failed where the second pull request is read after the hold was stored, and passes now | `trail/phases/phase-1.md`, row F5 | the second pull request's view held until the hold was stored, over `<run> test/watch-merge.test.ts -t 'asks no merge where the hold is stored while GitHub answers'` | holds: the case at the base failed on the comparison it asked for, and the case at HEAD passed |
| The new A10 case fails where the second judgment takes no release's hold | `trail/phases/phase-1.md`, claim 1 | `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts`, `releaseHold: null` in the second `mergeOwed`, over the case | holds: red |
| The names' case fails for a wrong list on either side | `trail/phases/phase-1.md`, claims 2 and 3 | `agentic mutate` of `record-names.ts` (`trail/refusals.md` taken out, `/` let into the middle part, the end of the pattern let go) and of `chain_check.py` (`/` let into the name), over the case | holds: four of four red |
| The end-to-end case fails for a wrong arm of the daemon | `trail/phases/phase-1.md`, claim 4 | `agentic mutate` of `apps/desktop/src/daemon/chain/step.ts` (the gate's arm that takes no closing record, the inspection's arm that takes every path), over the case | holds: two of two red |
| The snapshot's cleanup fails without its catch | `trail/phases/phase-1.md`, claim 7 | `agentic mutate` of the catch in `apps/desktop/test/worktree-snapshot.test.ts` over the file | holds: red |
| The files' cases write nothing into the tree | the diff | `<run>` over each of the five files alone, then `git status --porcelain` | holds: the five passed, and nothing was listed |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1707: the case waits for the setup's plan before it types and counts, and its comment says which calls it counts | `apps/desktop/test/release-dialog.test.ts:241-257` | holds in another form: the counts are of the messages the window sends, each counted as it is sent, so no answer can come too late and no wait is owed. The comment says what each count holds |
| #1707, last comment: the case A10 of #1739 | `apps/desktop/test/watch-merge.test.ts:559`, `apps/desktop/test/watch-merge.test.ts:582` | holds: no assertion of A10 stands on when the second pull request is read, and a case whose order the stand-in fixes holds the fact |
| #1772: what the case waits on under load is named | `frame/grounding.md` F3, `apps/desktop/src/daemon/base-bring-up.ts:123` | holds: a hold that ends when the first chain stops |
| #1772: the case reads its state without a wait a loaded machine runs past, and a run under load shows it | `apps/desktop/test/daemon-bring-up.test.ts:648` | holds: the gate cannot end before the hold is read. The late answer gives the issue's own failure at each run, which a loaded run gives now and then, so it shows more than the run asked for. A run under load came about too, at `04ad71796`, whose copy of the file is HEAD's: 27 of 27 passed, and the 1-minute load read just after it was 40.83 on 12 cores |
| #1808: what the case spends its time on is named by a measure | `frame/grounding.md` F7 | holds |
| #1808: the same facts in a time that leaves the limit room | `apps/desktop/test/inspection-state.test.ts:577`, `apps/desktop/test/inspection-state.test.ts:590` | holds: both cases end within a few seconds, under a limit of 60 s. The two lists are held at each name by calls, each arm end to end, and the check's own lapse at the names by `apps/desktop/test/pr-check-records.test.ts:513` but for `pr.ko.md.txt`, which the names' case holds |
| The release note, `changelog.md` | HEAD and the three issues, each sentence | holds: #1808's case is told apart from those that took an order for granted, and the snapshot's cleanup is named |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md`, *Scope* item 4, "in one start of `python3` and one call" | the daemon's function is called once for each name, as `changelog.md` and `pr.md` say |

One order stays open in the kept plan's case, and its comment names it: a timed read of the release's close drops the plan. The first such read comes two minutes after the daemon starts, and the whole file ran in about 13 s. Issue #1928 holds the product's defect, so it is no reason here.

```aicd
target: 04ad71796ff8b4a5d7815d95540d3c0befdded82 against 5bd26c99701cc7598ec60cc69e5f4fd9e4b3dec4
Verdict: withheld reason: (1) round-1#1, the fix pass's close: its answer says the replaced count of `apps/desktop/test/release-dialog.test.ts` handled two things, and it handled a third, that the dialog asks the setup's plan once at an opening (`apps/desktop/src/renderer/release-dialog.ts:184`); with that guard taken out the case at the base fails and every case of the file at HEAD passes, so the case also has to count the asks for `0.8.0` as one; (2) `changelog.md:3` says "Each case took for granted an order that load can turn round", and #1808's case took none, it ran out its 60 s
```

```aicd
target: dcd3aa74f1448810e6091d8f0b8a410191413432 against 5bd26c99701cc7598ec60cc69e5f4fd9e4b3dec4
confirms: round-1#1
Verdict: cleared
```
