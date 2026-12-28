# Inspection: 1798318088-the-background-work-stays-while-a-check-runs

## Claims re-run

`<scratch>` is the inspector's scratch directory. Each command ran in `apps/desktop` of a clone of its own there, and each break was made there. The three probes stand in `<scratch>/test_tmp_inspect.test.ts` and ran with `node scripts/test-in-electron.mjs`. The rows whose command runs `test/daemon-stay.test.ts`, the row of `changing` and the hello, and the last four rows, were taken again at `38361fae6`, after the repair of the first verdict. The files the other rows name did not change since that verdict.

| Claim | Source | Command | Result |
|---|---|---|---|
| The breaks of the stay's judgment: the six hours, the six reads, the unsettled wait and the last read | `trail/phases/phase-1.md:37`, and `trail/rounds/round-1.md`, finding 2 | `agentic mutate src/daemon/stay.ts`, four breaks, over `test/stay.test.ts` | holds: four red |
| The breaks of the watch's waits: the one more read after a check that ran and at another head, a read GitHub did not answer, the read's time, and a check that runs beside one that failed | `trail/phases/phase-1.md:42`, and `trail/rounds/round-1.md`, finding 1 | `agentic mutate src/daemon/watch-waits.ts`, five breaks, over `test/stay.test.ts` | holds: five red |
| The breaks of the daemon's own exit: the look before the end, the count of the reads that begins again, a wait that ends, the cause of the end, and the moment the six hours count from | `trail/phases/phase-1.md:49` and `:57`, and `trail/rounds/round-2.md` | `agentic mutate src/daemon/daemon-clients.ts`, five breaks, over `test/daemon-stay.test.ts` | holds: five red |
| The breaks of the watch's read of a head just sent, and of the time of its next read | `trail/phases/phase-1.md:64` | `agentic mutate` on `src/daemon/daemon-pull-request.ts`, two breaks, and on `src/daemon/daemon-pull-request-stage.ts`, one, over `test/daemon-stay.test.ts` | holds: three red |
| The breaks of the build's wait: the end of the turn asked for, a pull request GitHub did not answer, a fetch of the base that failed | `trail/phases/phase-1.md:74`, and `trail/rounds/round-1.md`, finding 2 | `agentic mutate src/daemon/daemon-prerequisites.ts`, three breaks, over `test/prerequisites-turn.test.ts -t 2049` | holds: three red |
| The breaks of the acts: a message that serves the window, the changes, the worktrees' turns and the word on a number | `trail/phases/phase-3.md:35` | `agentic mutate src/daemon/acts.ts`, four breaks, over `test/acts.test.ts` | holds: four red |
| The app keeps a daemon that says a change is under way | `trail/phases/phase-3.md:45` | `agentic mutate src/main/daemon-client.ts`, one break, over `test/daemon-client-reads.test.ts` | holds: red |
| The breaks of the exit beside an act: what `ready` says, the end of the reads, and the whole idle wait after an act | `trail/phases/phase-3.md:52` | `agentic mutate src/daemon/daemon-clients.ts`, three breaks, over `test/daemon-stay-acts.test.ts` | holds: three red |
| `changing` is asked before the reads a hello begins | `trail/rounds/round-1.md:192` | `agentic mutate src/daemon/daemon-clients.ts`, the two lines swapped, over `test/daemon-prerequisites.test.ts -t S16` | holds: red in the case that round added |
| Where each act runs: the changes, the worktrees' turns, the words on a number and the releases' closes | `trail/phases/phase-3.md:69` and `:74` | `agentic mutate src/daemon/daemon-wiring-clients.ts`, four breaks, over `test/daemon-stay-acts.test.ts` | holds: four red |
| A read of the watch under way ends before the daemon's exit: the break `watch: () => undefined` is red in S9 | `trail/phases/phase-3.md:81` | the claim's own command, `agentic mutate src/daemon/daemon-wiring-clients.ts` over `test/daemon-stay.test.ts -t S9` | holds: red in "lets the read of a failed check's output, which its last look began, end before it ends (S9)", at "expected [ 'idle' ] to deeply equal []" |
| An act that does not end puts off the daemon's stop for the six hours at most, and a git that hangs on a read with no limit keeps the process after it | `docs/architecture.md:34`, `docs/architecture.ko.md:34`, `changelog.md:22` and `:30`, `gaps.md:36` | the probe `hangpush`: the built daemon, a push whose `git check-ignore` hangs, the clock moved past six hours | holds: the stop line named the wait limit as the six hours passed, the process still ran 60 s later, and a second daemon on that run folder ended with code 75 |
| A press that opens a pull request gets up to three seconds to finish at "Quit Owlery Completely…" | `changelog.md:28`, `trail/phases/phase-3.md:27` | the probe `cutpr`: the daemon closes while `gh pr create` waits, and GitHub answers 1.5 s later; and `test/daemon-open-pull-request.test.ts -t "waits at the daemon"` | holds: the close waited, `gh pr create` ended by itself and `gh pr view` followed, and the case passes |
| Within the six hours a wake with no network ends nothing | `changelog.md:21` | the probe `nap`: a check runs, an hour passes asleep, and GitHub answers nothing after it | holds: 60 idle waits later the daemon had asked for no exit |

No run left a path in the clones that git lists.

## The change against the issue

This is the first of two pull requests and closes no issue. The cut is the row of 2026-12-28 in `frame/plan.md` *Judgments of the run*, by `CLAUDE.md` *Work items across sessions and machines*, and `changelog.md` *What comes with the second part* names what is left.

| Item of the issue | Read against | Result |
|---|---|---|
| A daemon with no client stays while a pull request it watches has checks that run, and ends once none is left | `apps/desktop/src/daemon/watch-waits.ts` `WatchWaits`, `apps/desktop/src/daemon/daemon-clients.ts` `idled`; `apps/desktop/test/daemon-stay.test.ts` | holds, also for a check beside one that failed, and for a head the chain, the press or the person sent just before |
| It stays while a merge the person gave Owlery waits on something that comes without them | `apps/desktop/src/daemon/daemon-clients.ts` `waitsElsewhere` | holds where the merge waits for a check that runs. Every other such wait is left to the second pull request |
| The stay has a bound, so that a check that never ends does not keep a daemon for good | `apps/desktop/src/daemon/stay.ts` `STAY_LIMIT_MS`, `stayOwes` | holds for a check: six hours, then a last read, six at most in a row |
| The person is told where the bound ended a merge's wait | `changelog.md` *What comes with the second part* | left to the second pull request |
| Left out: a person who refused Owlery's notifications is told nothing there | `changelog.md` *What to know* | holds: named as a limit |
| What the stay costs is measured and stands within *Memory design* | `changelog.md` *What comes with the second part* | left to the second pull request |
| "Quit Owlery Completely…" ends it at once, as today | `apps/desktop/src/daemon/main.ts` `stop`, `apps/desktop/src/daemon/daemon.ts` `close` | holds for a daemon that waits. With an act under way the close is as it was before this work |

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
