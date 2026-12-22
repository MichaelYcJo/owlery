# Inspection: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

In the commands, `<n>` stands for `node scripts/test-in-electron.mjs`, run with `--cwd apps/desktop` in a clone at the audited commit. Each break of `leftover-ends.ts` ran only the cases over given readings with a stand-in for the signals, so no real process could be signalled.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A live run's maker, what it descends from and what descends from it are spared; each named run has ended; the reader is spared | `trail/phases/phase-3.md:47` | `agentic mutate apps/desktop/src/daemon/leftover-ends.ts` with the makers dropped from `sparedOf`'s first line, then from `withAncestors`, `folders.every(… === "ended")` dropped, and `process.pid` dropped from the makers. Tests: `<n> test/leftover-ends.test.ts --bail=1 -t 'a leftover of\|the ending of'` | holds: 4 of 4 red |
| The group counts only while no process holds its id, `SIGKILL` compares the start, and no id below 2 is signalled | `trail/phases/phase-3.md:52` | the same command, with `ledByNone`, the start and `pid < 2` dropped | holds: 3 of 3 red |
| A process that got a signal and still runs as Owlery ends is given as not ended | `trail/rounds/round-2.md:63` | the same command, with `cut` doing nothing | holds: 1 of 1 red |
| The stop is read again, and the ending is asked for only where the run runs once more | `trail/phases/phase-3.md:64` | `agentic mutate apps/desktop/src/daemon/gate-outcome.ts`, the two breaks the claim names. Tests: `<n> test/gate-outcome.test.ts --bail=1` | holds: 2 of 2 red |
| A live run's process is left out, an environment is told by the whole command line, and the words name every ended id and each that stayed | `trail/phases/phase-1.md:43`, `trail/phases/phase-2.md:62`, `trail/phases/phase-3.md:59` | `agentic mutate apps/desktop/src/daemon/gate-leftovers.ts`, four of the breaks the claims name. Tests: `<n> test/gate-leftovers.test.ts --bail=1` | holds: 4 of 4 red |
| The case of #1781 fails where the Korean edition loses the heavy command's folder | `trail/phases/phase-1.md:88` | `agentic mutate docs/architecture.ko.md`, the break the claim names. Tests: `<n> test/gate-leftovers.test.ts --bail=1` | holds: red |
| Four cases with real processes were seen red against the code before their phase | `trail/phases/phase-1.md:34`, `trail/phases/phase-2.md:48`, `trail/phases/phase-3.md:33`, `trail/phases/phase-3.md:38` | `agentic red --from <the commit each claim names>` over `apps/desktop/src`, one call for each case | no result: the session's permission check refused the call, and it was not taken another way |
| `## Removes`: the rule that Owlery ends no process a run left, and `makerOf` and `makerGone` at their old place | `frame/design.md` *Removes* | `git grep -n -e "ends none of them" -e "It ends none" -e "Owlery ends none" -e "ends no process" -- . ':!agentory/threads'`, `git grep -n "makerOf\|makerGone"`, and both editions of `docs/architecture.md` read against the base | holds: no sentence of the rule was found in this sample, and both functions stand in `run-makers.ts` alone |
| At 7c4daff22: what the maker of a live run started is counted no more, the maker is, and a folder that was not read makes the leftovers of earlier runs not read | `changelog.md:11`, the repair 873257481 | `agentic mutate apps/desktop/src/daemon/gate-leftovers.ts`, five breaks: no test of the makers; the maker itself left out in place of what it started; a failed listing not told; the makers not handed over; another folder listed. Tests: `<n> test/gate-leftovers.test.ts --bail=1` | holds: 5 of 5 red. One of the cases gives the four processes of the first inspection's probe, and only the daemon 601 is counted |
| At 7c4daff22: the four breaks of `gate-leftovers.ts` the first inspection ran, since the repair touched that file | the fifth row of this table | the same command, with those four breaks | holds: 4 of 4 red |
| At 7c4daff22: the four cases with real processes that were seen red | `trail/phases/phase-1.md:34`, `trail/phases/phase-2.md:48`, `trail/phases/phase-3.md:33`, `trail/phases/phase-3.md:38` | not run: the permission check denied the call at the first inspection, and no approval has come | unverified, and answered by the person who may approve the call. What was read bears on them and shows no red: at 128975afc `earlierLeftoversOf` takes each process with parent 1 and asks no run's state; at ae214a088 no file of `apps/desktop/src/daemon` holds the words `ended by Owlery`; at a8ab72729 none holds `which Owlery ended`, and `leftover-ends.ts` reads no makers and has no `a run that still runs stands on it`. Each case expects what its old code lacks. The two files that hold them passed in the gate's first run, which ran every test file |
| At 7c4daff22: the repair is small by the two judged clauses | `git diff e039dfea3..7c4daff22 -- apps` | read, with the five breaks above | holds: cases fail with the change taken out, and it alters no format another program reads |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1760: a run that still runs is told from one that ended by the maker's id, and the parent still tells whether anything holds the process | `run-makers.ts#runState`, `gate-leftovers.ts#earlierLeftoversOf` | holds |
| #1760: a case holds a detached process of a live run left out, and one of an ended run named | `apps/desktop/test/run-makers.test.ts`, *a process with parent 1 that names a run's folder* | holds |
| #1781: the sentence names both folders, in both editions | `docs/architecture.md:469`, `docs/architecture.ko.md:469` | holds |
| #1761: the owner's answer is recorded on the issue | the issue's comment of 2026-12-22 | holds |
| #1761: only a process of a run that has ended gets a signal, never one of a live run, one a person started or one whose run cannot be told | `leftover-ends.ts#judgedOf`, `#earlierJudgedOf`, `#sparedOf`, `#endShown` | holds: each signal follows a new reading, goes to one id, and needs the group, the environment or the descent to show the run |
| #1761: at a run's end and before a second run, each allowed leftover is ended, and the gate's record and the chain's sentence name each as ended | `daemon-gate.ts#GateSubject.gateRun`, `chain-command-stages.ts#gate`, `gate-leftovers.ts#leftItems`, `#earlierLeftWords` | holds; a signal at the commit of a passed run's record and a second signal are #1773's S7b and S7c |
| #1761: a case holds a leftover ended and a live run's process left alone | `apps/desktop/test/leftover-ends.test.ts`, *the machine's own processes* | holds |
| #1801: what the reading met is named | `frame/design.md:29` | holds: a process that was ending |
| #1801: one that was ending is not counted, and one that was left is ended at the stop | `leftover-ends.ts#endShown`, `daemon-gate.ts#GateSubject.gateRun`, where a stop at a request does not stop the ending | holds |
| The release note and the documents against HEAD | `changelog.md:11`, `docs/architecture.md:469`, `docs/architecture.ko.md:469` | does not hold: `earlierLeftoversOf` leaves out a live run's process only where its command line names that run's folder, or where it descends from one that does. A probe gave it a daemon 601 that an ended check left, which runs a check itself: its shell 602 (`/bin/sh -c pnpm test`), the runner 603, whose `TMPDIR` is in the live run's folder, and 604, whose arguments name that folder. It counted 601, 602 and 603 as left by earlier runs. `sparedOf` calls 602 and 603 a live run's own, so they are not signalled, but the sentence of the run again counts them and their cores. |
| At 7c4daff22, #1760: a run that still runs is told from one that ended by the maker's id | `gate-leftovers.ts#earlierLeftoversOf`, `#runLeftovers` | holds: the count now asks the makers `run-makers.ts#runningMakers` gives, as the ending does |
| At 7c4daff22: the release note against HEAD | `changelog.md` | holds: the title, the first ten of the record, the processes left out, the maker that is counted and the folders that were not read are as the code has them |
| At 7c4daff22: the documents, which stand unchanged, against HEAD | `docs/architecture.md:469`, `docs/architecture.ko.md:469` | holds: "less the processes of a run that still runs" is true of the live run's shell and runner now. The code also leaves out whatever else that run's maker started, which the sentence does not spell out; Owlery's record names each such process with `it belongs to a run that still runs`, so the sentence reads in the same sense |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 2: the leftovers of earlier runs "leave out each process of a run that H1 says still runs" | The probe above: a process of such a run is counted where it names no folder in its arguments and descends from a leftover. Corrected in 7c4daff22, which states what the code at HEAD does. |
| `routing.md` *Why this way*: "The work item takes three issues, #1760, #1781 and #1761" | The change also fixes #1801, as `changelog.md` and `frame/plan.md` say. The route still fits. |

```aicd
target: e039dfea38c654bf3a209e5c77194f7c715b54e3 against 0e8e057d4ced1f41a2026e83387296e9241265f1
Verdict: withheld reason: `changelog.md:11` says of a run that still runs that "neither its processes nor what descends from them are counted", and both editions of `docs/architecture.md:469` say the earlier runs' leftovers are "less the processes of a run that still runs", but `gate-leftovers.ts#earlierLeftoversOf` counts the shell and the runner of a live run whose daemon an ended check left, since their arguments name no folder; either the three sentences say that a process is left out where its arguments name a live run's folder or it descends from one that does, or the code leaves out what a live run's maker started
```

```aicd
target: 7c4daff2297e578b0a559cb69f3a3d0d7c502758 against 0e8e057d4ced1f41a2026e83387296e9241265f1
Verdict: cleared
```
