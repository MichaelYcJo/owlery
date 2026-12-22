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

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 2: the leftovers of earlier runs "leave out each process of a run that H1 says still runs" | The probe above: a process of such a run is counted where it names no folder in its arguments and descends from a leftover. |
| `routing.md` *Why this way*: "The work item takes three issues, #1760, #1781 and #1761" | The change also fixes #1801, as `changelog.md` and `frame/plan.md` say. The route still fits. |

```aicd
target: e039dfea38c654bf3a209e5c77194f7c715b54e3 against 0e8e057d4ced1f41a2026e83387296e9241265f1
Verdict: withheld reason: `changelog.md:11` says of a run that still runs that "neither its processes nor what descends from them are counted", and both editions of `docs/architecture.md:469` say the earlier runs' leftovers are "less the processes of a run that still runs", but `gate-leftovers.ts#earlierLeftoversOf` counts the shell and the runner of a live run whose daemon an ended check left, since their arguments name no folder; either the three sentences say that a process is left out where its arguments name a live run's folder or it descends from one that does, or the code leaves out what a live run's maker started
```
