# Inspection: 1798318088-the-background-work-stays-while-a-check-runs

The audit of the second pull request, phases 2, 4 and 5, ran at `e7ac21c01` as a first run does, since the commit the block before it names is no ancestor of this branch. It read the issue against both parts. The run at `36a5de37a` read what that commit alone changed, which is no code: the first three rows of *Claims re-run* are its own, and the other rows stand from the audit at `e7ac21c01`. The rows of the first part's inspection stand in this file at the merge of the first pull request.

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each command ran in `apps/desktop` of a clone of the inspector's own there, at `e7ac21c01`, and each break was made there. The probes are `test_tmp_inspect_begun.test.ts` and `test_tmp_inspect_dirs.test.ts` of that clone.

| Claim | Source | Command | Result |
|---|---|---|---|
| A merge or a release that Owlery's last look found waiting for the person alone keeps nothing running | `changelog.md:9` | read: `src/daemon/watch-waits.ts` `judged`, `onItsWay`, `mergeWait`, `comesUnjudged`; `src/daemon/pull-request-watch.ts` `holdKept`, `withFailedRead`; `src/daemon/daemon-release-close.ts` `goesOn`; `src/daemon/release-close-stops.ts` `closeWait` | holds. A look that judged a merge to be the person's ends its wait, each named hold survives a later failed look, and each stop of a release ends its wait. An hour of failed looks is no such finding, so the merge it leaves unread is no longer spoken of. A step taken or a decision read while GitHub does not answer ends the person's part, and `changelog.md:25` says that the process stays then. A hold with no name gives way to the hour of failed looks, as `gaps.md` says, and there the last look found nothing |
| A release whose close has not begun, and that waits for a pull request into its branch that is no work item's, keeps the process for the six hours, and the notification says that the close still waits for it | `changelog.md:24` | read: `src/daemon/release-close.ts` `closeOwed`, `src/daemon/daemon-release-close.ts` `goesOn`, `test/daemon-stay-release.test.ts:79`; and the probe `test_tmp_inspect_begun` of the audit at `e7ac21c01`, whose code is the one of HEAD | holds: before the close has begun the wait is no stop, and the case at the limit passed in the broad run. Once it has begun the wait is the stop `held`, which ended the process as `idle` in the probe, and the sentence no longer speaks of that |
| Rows 3 to 6 of *Not verified* are closed by the broad gate at `e7ac21c01`: exit 0, but for the 18 files a person runs | `gaps.md`, *Not verified* | read: `trail/gate.md`, its last run, and `git log --name-only e7ac21c01..36a5de37a` | holds: the run passed at that commit and names 18 files skipped whole, and only this work item's records follow it |
| Close of `round-9#1`: the case of a step marked taken whose commit a hook refuses fails in its old text, and passes in the new one | `trail/rounds/round-9.md`, finding 1 | `node scripts/test-in-electron.mjs test/watch-merge-unread.test.ts`, with the file as `d6869b9ec` holds it and as HEAD does | holds: the row of the refused step failed in the old text, and the file passed in the new one. The new text still asks for the hour once, for no other notice, and for no merge |
| Close of `round-9#2`: the case of a reversal fails in its old text, and passes in the new one | `trail/rounds/round-9.md`, finding 2 | `node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts`, with the file as `d6869b9ec` holds it and as HEAD does | holds: "expected [ 'error', 'inbox', … ]" in the old text, passed in the new one |
| The first judged clause for `413f97be1`: each behaviour the fix speaks of is held by a case | `413f97be1` | read: `test/watch-merge-unread.test.ts:145` to `:185`, `test/daemon-record-reads.test.ts:136` to `:185` | holds: the commit changes no code. Each act and read of the two cases waits for the state it stands on: the hold gone from the lists, the notice of the hour, and the list with the moved head |
| The second judged clause for `413f97be1`: the fix needs no reader beyond this one | `413f97be1` | read: its diff | holds: two test files and one sentence of `gaps.md`, which the next row reads |
| Where the worktree's files name no directory for the branch, or more than one, the process stays for the merge to the six hours after a move of the base lapsed the inspection at the same head | `gaps.md`, *Not done*, which no round read | the probe `test_tmp_inspect_dirs`: `routing.md` removed, and a second directory that names the branch, each in no commit and each with a move of the base after it | holds in both: the wait stood unsettled, each read of the watch asked for one read of the branch, and the end was `wait limit` with "The merge goes on once Owlery is open" |
| The breaks of the wait for a merge: a judged hold, a review, a check not listed yet, a merge no read has judged, a lapsed inspection, a draft, the head, the marks to push, the hour of failed reads, a release that stops, a failed check | `trail/phases/phase-2.md`, *The breaks*, and the closes of rounds 6 to 8 | `agentic mutate src/daemon/watch-waits.ts`, eleven breaks of the text at HEAD, over `test/stay.test.ts` | holds: eleven red |
| The breaks of the notices at the limit: a muted work item, a release that waits for somebody else's pull request, a check that is told of to nobody | `trail/phases/phase-4.md`, *The breaks*, and round 6 | `agentic mutate src/daemon/stay.ts`, three breaks, over `test/stay.test.ts` | holds: three red |
| The breaks of the release's wait: a stop of the person's, work still to merge, and who ends the hold on a merge | `trail/phases/phase-2.md`, *The breaks* | `agentic mutate src/daemon/daemon-release-close.ts`, three breaks, over `test/release-close-stays.test.ts` | holds: three red |
| What the daemon stopped waiting for goes first, and the one notice counts it | round 6, and `docs/architecture.md:918` | `agentic mutate src/daemon/daemon-notices.ts`, two breaks, over `test/daemon-notices.test.ts` | holds: two red |
| The read of the watch that finds no cleared inspection has the branch read anew, once | `trail/rounds/round-8.md`, finding 1 | `agentic mutate src/daemon/daemon-pull-request.ts`, two breaks, over `test/daemon-stay-persons.test.ts -t "ends where the base"` | holds: two red |

No run left a path in the clones that git lists, beside the probes.

Not run again, since the launcher gave them no turn on the machine within the audit: the breaks of the seam from the end at the limit to the notices (`trail/phases/phase-4.md`), of the release's wait into the idle exit (`trail/phases/phase-2.md`), of the read of the branch after a reversal, and of the time between two reads (`trail/phases/phase-5.md`). Their cases passed in the broad run, and nothing here shows them red.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A daemon with no client stays while a pull request it watches has checks that run | `apps/desktop/src/daemon/watch-waits.ts` `checksWait`; `apps/desktop/test/daemon-stay.test.ts` | holds, from the first part, and unchanged |
| It stays while a merge the person gave Owlery waits on something that comes without them | `apps/desktop/src/daemon/watch-waits.ts` `mergeWait`, `comesUnjudged`; `apps/desktop/src/daemon/daemon-release-close.ts` `stays`, `holdEnds`; `apps/desktop/test/daemon-stay-merge.test.ts`, `daemon-stay-persons.test.ts`, `daemon-stay-offline.test.ts`, `daemon-stay-answered.test.ts`, `daemon-stay-release.test.ts` | holds. In one state that `gaps.md` names it ends early: GitHub has answered nothing since the daemon started, and the store holds a check not listed yet as the person's. Nothing the daemon holds tells the two apart there, and the merge waits until Owlery is opened, as before this work. That is no state in which the daemon knows of a wait that comes without the person |
| It ends once neither is left | `apps/desktop/src/daemon/daemon-clients.ts` `idled`; the same files | holds. The states of `gaps.md` that keep it longer keep it to the six hours: a commit made outside Owlery while GitHub does not answer, an uncommitted edit of the records' directory with a move of the base, and a branch git cannot read. Each is within the bound the next item asks for |
| The stay has a bound, so that a check that never ends does not keep a daemon for good | `apps/desktop/src/daemon/stay.ts` `STAY_LIMIT_MS`, `stayOwes` | holds: six hours, then a last read, six at most in a row, for a merge and a release too |
| The person is told where the bound ended a merge's wait | `apps/desktop/src/daemon/stay.ts` `noticesAtLimit`; `apps/desktop/src/daemon/daemon-notices.ts` `stopsWaiting`, `toTell`; `apps/desktop/test/daemon-stay-limit.test.ts` | holds: one notice for each, and one that counts them where more than three go; none for a work item the person muted |
| Left out: a person who refused Owlery's notifications is told nothing there, and the daemon's log says it | `apps/desktop/src/daemon/daemon-notices.ts` `stopsWaiting`; `changelog.md:23` | holds |
| What the stay costs in memory and in calls to GitHub is measured and stands within *Memory design* | `apps/desktop/measurements/daemon-stay.md`; `docs/architecture.md:859`; `apps/desktop/test/daemon-stay-calls.test.ts` | holds: 27.4 to 28.2 MB in three launches for a daemon that waits for a check, and the calls of one read of each wait, 240 an hour at most for one merge of the 5,000 GitHub gives. The memory of a stay for a merge, a release or a build is named as not read |
| "Quit Owlery Completely…" ends it at once, as today | `apps/desktop/src/daemon/main.ts` `stop`, which the diff does not change | holds: a stop reads no wait and hands on no notice of the limit |
| The comment of 2026-12-26: a build that waits for another issue's work | the first part, and `apps/desktop/src/daemon/daemon-clients.ts` `waitsElsewhere` | holds, from the first part, and unchanged |

## Notes

No note.

```aicd
target: 378ed0e627d3f781af52a7ab7d9b86485c1a07f1 against cdcd8f5fae5b6ddb2299972748c6406e961d80b8
Verdict: withheld reason: (1) `changelog.md:28` says a press that waits on GitHub is cut at once, and `apps/desktop/src/daemon/daemon.ts` `close` lets the press that opens a pull request, and a push of the Changes tab, go on for up to 3 seconds, so the pull request can still be opened; (2) `changelog.md:21` says the process ends where the network is not back about five minutes after a wake, and `apps/desktop/src/daemon/stay.ts` `stayOwes` ends it so only once the six hours have passed; (3) `docs/architecture.md:34` and `docs/architecture.ko.md:34` say an act that ends in no way keeps the daemon for the six hours alone and a wait that never ends keeps no process for good, and `changelog.md:9` and `:22` say each git has a limit of its own and an act still under way at the six hours is cut, while a `git check-ignore` that hangs in a push (`apps/desktop/src/daemon/commit-reads.ts` `ignoredAmong`) has no limit and keeps the process after its stop line, with the run folder held; (4) the claim of `trail/phases/phase-3.md:79` does not hold: with `watch: () => undefined` in `apps/desktop/src/daemon/daemon-wiring-clients.ts` the case S9 of `apps/desktop/test/daemon-stay.test.ts` passes, so no case holds that the daemon's exit waits for a read the watch still owes, such as the output of a check its last look found failed
```

```aicd
target: 2ffabdafc2a84caf179b871f8c30b46060cddace against 635f750b05d690e4adb4774ba6bf14b5dedb311d
Verdict: cleared
```

```aicd
target: e7ac21c017766e580a69b6f8c872abab4366d7ca against 2be3e510097694919998ef542ad2549b9350a649
confirms: round-9#1
confirms: round-9#2
Verdict: withheld reason: (1) `changelog.md:24` says a release that waits for a pull request into its branch that is no work item's keeps the process for the six hours, and that the notification then says the close still waits for it, while once the close has begun, as with its settle's pull request open, `apps/desktop/src/daemon/release-close.ts` `closeOwed` makes that wait the stop `held`, so `apps/desktop/src/daemon/daemon-release-close.ts` `goesOn` keeps no process: the person is told "The pull request waits for you" and the process ends after a minute; the sentence holds only before the close has begun, as `gaps.md` says of the same limit; (2) `changelog.md:9` says what Owlery shows as waiting for you keeps nothing running but for the cases *What to know* names, while a merge whose reads failed for an hour shows as waiting for the person (`apps/desktop/src/shared/line-state.ts` `lineState`, `apps/desktop/src/shared/merge-left.ts` `HOLDS.unread`) and keeps the process to the six hours (`apps/desktop/src/daemon/watch-waits.ts` `mergeWait`, `docs/architecture.md:34`), and *What to know* names of it only the case of Owlery opened with no network
```

```aicd
target: 36a5de37af373d143e8c09fccb61c6a2a1df4fa2 against 2be3e510097694919998ef542ad2549b9350a649
confirms: round-9#1
confirms: round-9#2
Verdict: cleared
```
