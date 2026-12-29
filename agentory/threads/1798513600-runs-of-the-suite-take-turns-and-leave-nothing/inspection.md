# Inspection: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

This inspection is of the third part, phase 5 (#2170). The commands ran in `apps/desktop` of a clone at the audited commit, but for the row that names another. The probes started each run in a process of its own over the launcher's modules at the audited commit, with 4 slots, on turn's ports of the inspection's own and the times the launcher uses. The first two verdict blocks are the first part's (#2105), and the rows they rest on stand in this file as #2172 merged it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of S28 to S33 are red against the modules as phase 1 left them, the one on a program at the turn's port in a process of its own among them | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/trail/phases/phase-5.md` *Seen red* | `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts test/suite-turn.test.ts --reporter=verbose` with `apps/desktop/scripts` as `7c587eea7` holds it | holds: 14 of 56 cases failed. Among them is each case tagged S28 to S33, and each new one failed on the state it is named for |
| 19 breaks of `suite-turn.mjs`: 17 red, and the one that asks a program each 20 ms in place of each 10 s survives and changes no result | the same | `agentic mutate scripts/suite-turn.mjs --timeout 150 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1"` with the record's 19 pairs | holds: 18 red, with the third, which survived before `fcafefcb0`, red now, and the eighteenth `SURVIVED` |
| A run that goes on without its slots beside a silent holder of the turn is red, a break of the inspection's own | S31 | the same call, a 20th pair: `return without(…)` in place of the `break` after a silent answer on the turn's port | red |
| 2 breaks of `suite-port.mjs#watch`: one red, and one survives that costs one question to a port that is free already | the same record | the same command over `scripts/suite-port.mjs` | holds: 1 red, 1 `SURVIVED` |
| A run waits on beside a suspended run and takes its slots once the working run ends, and one that needs the suspended run's slots starts without its own | the same record, *Runs* | a probe: a suspended run of 1, one of 3 that works, one that asks 2 and waits, then one that asks 4 | holds: 27 s after the stop the waiting run still waited, and it held 2 slots as the working one ended. The one that asked 4 started without slots 2 s after it asked |
| A run that waits for a suspended run's slot starts without its slots within about 20 s | `changelog.md:21`, `docs/testing.md:188` | a probe: a suspended run of 1, and one that asks 4 and waits at the stop | holds: 20.0 s after the stop, and it said so |
| A run takes free slots at once beside a suspended run on the lowest slot | the record, *Runs* | a probe: that run stopped, then a run that asks 2 | holds: it held them 0.1 s after the stop and said nothing |
| Runs behind one that is suspended with the turn take their slots in their order, and the suspended one takes its own once it goes on | the record, *Runs*, and `changelog.md:14` | two probes with `SIGSTOP` to the holder of the turn: one in which every slot frees 3 s later, one in which a working run holds 3 of 4 slots for 32 s | holds: 20 s after the stop the first two held 2 slots and 1 in their order, and a later one held its slot 2 s after it came. In the second the first waited past the stop, held 2 slots as the working run ended, and the one behind followed 2 s later. The suspended run had its slots in both once enough were free |
| The close of `round-6#1`: the case "are no other case's before the case ends" is red before the fix | `trail/rounds/round-6.md`, the close | `agentic red --from be4c08e10~1 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts -t "are no other case"' test/suite-ports.ts` | holds: red, `expected 0 to be greater than or equal to 68` |
| The close of `round-6#1`: runs of the two files beside each other pass | the same | `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts`, 4 at once, 3 times | holds: 12 of 12 passed, beside the broad gate |
| The close of `round-6#1`: what the replaced lines handled is kept, and a case holds the changed behaviour | the same, the first judged clause | the diff of `be4c08e10`, read | holds: a held port sends the case to another block, each port is bound once before it is given, the range is under the system's own, no range ends in a named error, and the marks go with the case or its process. Each case asks as many slots as its range was drawn for |
| The close of `round-6#1` alters no format another program reads | the same, the second judged clause | the same diff, read | holds: it changes two files that only the tests read |
| Nothing of the three `## Removes` rows of phase 5 stands | `frame/design.md` *Removes* | `git grep -nE "starts without its slots where another program\|next to take the turn\|each of them can start without\|also where enough are free" -- . ':!agentory'`, and the three cases, read | holds: no line, a sample by the words |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A run that waits for slots goes on waiting beside a suspended run while the slots of the runs that answer are enough for it, and takes them once they are let go | `apps/desktop/scripts/suite-turn.mjs#takeSlots`, the count of `unanswered` | holds, and the probe shows it |
| A run that needs a suspended run's slots still starts without its slots, within the time H1 of #2105's frame gives | the same, and `apps/desktop/scripts/suite-port.mjs#watch` | holds: 20.0 s in the probe, and 2 s at a first question |
| A run that meets a suspended run's slot at its first question goes on to the other slots, and takes free ones where they are enough for it | the same: the loop binds every free slot before it asks any holder | holds |
| A run behind one that is suspended while it holds the turn takes its slots where enough are free | the same: the loop under "The turn" goes past a silent holder, and the run keeps its place in the line | holds |
| A case holds each of these | `apps/desktop/test/suite-turn-slots.test.ts` S28, S29, S30 and "asks a run that holds its slots again"; `apps/desktop/test/suite-line.test.ts`, the three cases of S31 | holds: each new one is red without the change |
| The rule in `docs/testing.md` *The runs of a work item*, with its Korean edition, needs the condition | `docs/testing.md:188`, `docs/testing.ko.md:188` | holds: both state it, alike, and as the code does |

## Notes

No note.

```aicd
target: 3bab62e9e270f4bba9fb50192d28fed7f00fec74 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: withheld reason: `docs/testing.md:188` and `docs/testing.ko.md:188` say that the runs behind a run suspended while it holds the turn go on "each with its slots where enough are free", and `changelog.md:15` says that they start without slots "where too few slots are free", but `apps/desktop/scripts/suite-turn.mjs#takeSlots` starts each of them without slots while the suspended run holds the turn's port, however many slots are free: in a probe three runs that asked 1 slot started with none while all 4 were free. The sentences hold for a suspended holder of slots alone
```

```aicd
target: 6064b61b05d7df3992fd8e60aa7a61cc0edf2f12 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: cleared
```

```aicd
target: 078114138afca940be58d9902acc6869bf087761 against 7c587eea79675265d539a260b9d2b32191b9d9e9
confirms: round-6#1
Verdict: cleared
```
