# Inspection: 1798691977-the-suites-waits-cost-no-machine-time

This inspection covers phase 3, the last part of #2223, and reads the issue as a whole, since this part closes it. The first two verdict blocks below are those of #2221 and of phase 4, whose tables stand in the merged commits of their pull requests. The runs stood in clones of `d48dd14e5`, one break at a time in `apps/desktop`. After that commit come the gate's record, the rows it closes in `gaps.md` and the sentence of the issue that Q1 and *Judgments of the run* now hold.

## Claims re-run

`<cases>` is `node scripts/test-in-electron.mjs test/suite-spare.test.ts test/suite-turn-slots.test.ts test/suite-line.test.ts --reporter=verbose`. The measured scenes ran `takeSlots` in processes of their own, at the launcher's own times, on ports outside the machine's and, for the first scene, outside those of the suite's cases.

| Claim | Source | Command | Result |
|---|---|---|---|
| Small runs no longer wait behind a wide run that waits, and the wide run starts as before | `trail/phases/phase-3.md`, the first table | One run of 7 slots for 30 s, a second that asks 7, then five runs of one slot and one of two, with the modules of `786e80b0d`, of `ea8d1cbcf` and of this part | holds: the small runs waited 18.2 to 27.8 s, 17.8 to 27.7 s and 0.0 to 0.2 s, and the second wide run 29.5, 29.5 and 29.6 s |
| A wide run can wait longer than before, inside its bound | `trail/phases/phase-3.md`, the second table | Four runs of one slot that end after 8, 16, 24 and 32 s, a run that asks 7, then three of one slot, with the modules of `ea8d1cbcf` and of this part | holds: 6.6 s before and 22.6 s now, with the last of the four gone 30.5 s after the wide run came. The three small runs waited 8.0 to 8.2 s before and not at all now |
| Nobody passes a run that waits and asks every slot | `trail/phases/phase-3.md`, the field `asked` | A run of 7, a second that asks 7, one that asks all 10, then one of one slot | holds: they started in that order |
| Each check of the list of spare slots, and the order of what is kept, is red where it is broken | `trail/phases/phase-3.md`, the breaks of `suite-spare.mjs` | `agentic mutate scripts/suite-spare.mjs` with seven `--replace`, over `test/suite-spare.test.ts` | holds: 7 of 7 red |
| The second question before a run keeps a spare slot, the line it does not know whole, a run ahead that asks every slot, and the wide run's own try are each watched | `trail/phases/phase-3.md`, the breaks of `suite-turn.mjs` and `suite-line.mjs` | `agentic mutate` with one `--replace` each, over `<cases> --bail 1`, and the substitute for a suspended holder's slot over `-t S12` | holds: each red. A first form of the last break had no verdict, since it left the run without a rest, and it was written anew |
| The wide run's bound is held by the case of S9 | `frame/design.md` S9 | The slots it keeps cut to none and to three, over `-t 'S9 of'`; a later run that takes any free slot, over the whole file | holds: the first two red by that case, the third by the case on a run that names its spare slots only later. One kept slot less passes that case and is red by the case of H1 |
| A run that the system is too short to give a port waits, and for 2 minutes in all | `trail/rounds/round-7.md`, the close of finding 2 | No wait at the turn, and no end of it, in `suite-turn.mjs` | holds: 2 of 2 red |
| The cases no longer fail on their own timing | `trail/rounds/round-7.md`, the close of finding 1 | `<cases>`, 12 times | holds: 91 passed each time. One earlier run failed a case while a probe of this inspection asked ports in the range the cases use, which is how that failure is read |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the wait of a one-file run beside a wide run is measured before and after, on the same mix of runs | `trail/phases/phase-3.md`, with the first scene above | holds |
| *Done when* 2, its first half: a run that fits the free slots no longer waits for a wide run that cannot start yet | `apps/desktop/scripts/suite-spare.mjs`, `suite-turn.mjs#takeSlots`, and the case of S8, which is red where no slot is named | holds. It waits on behind a run that asks every slot, and behind a launcher that does not hold this work, as `docs/testing.md` and `changelog.md` say |
| *Done when* 2, its second half: the wide run's own wait keeps a bound a case holds | The case of S9, with the breaks above | holds: it starts at the latest as the runs end that held slots as it got the turn |
| The comment of 2026-12-31 on the line's connections | `suite-line.mjs#joinLine`, `suite-turn.mjs`, where a waiting run follows the turn | holds: of the line it asks the nearest run alone, and beside it the run with the turn |
| The comment of 2026-12-31 that a small run on spare slots "must not add to that wait" | *Done when* 2, `frame/questions.md` Q1, *Judgments of the run* of `frame/plan.md` | the change can add to it, inside the bound. The body asks for a bound and for small runs that do not wait beside free slots, and the two cannot both hold with nothing added. The body is what this is judged by. Q1 puts the sentence and the figures before the owner, who can still answer otherwise |
| `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item* | The modules at HEAD | holds, and the two say the same |
| `changelog.md`, whole, as one text for the three parts | The tree at HEAD, the phase records, and the file at the base | holds: #2221's two sections are the base's, and in the one on the line each bullet is true of the code, the longer wait of a wide run among them |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` row 4, closed by the run on the machine's own slots | The row asks that the small run's cases run before the second wide run prints a file, and its closure says that this was not read. That the small run started first, about 21 s before, was |

```aicd
target: 7d3941142ab17c3786a1b10399fefe8bcdf6893d against ae2677538994053b57f936d803ceeafbc6b9350e
Verdict: cleared
```

```aicd
target: c27f6d613f9d33d6e6550d2a3f9372d5c4324a01 against de02328f058b092c94161974fbdc39cfe678dc14
Verdict: cleared
```

```aicd
target: 0a57b05e0befc96d5aa7ed81f20bb43f94fed901 against ea8d1cbcf6f9f7e38a72376d4fefbfe0783b6d43
Verdict: cleared
```
