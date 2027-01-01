# Inspection: 1798691977-the-suites-waits-cost-no-machine-time

This inspection covers phase 4, a part of #2223, over the base that holds #2221. The first verdict block below is #2221's, and its tables stand in that pull request's merged commit. The runs stood in a clone of `101e39d9a`, one break at a time in `apps/desktop`. After that commit come the gate's record, the row of `gaps.md` it closes and two sentences of `trail/phases/phase-4.md`.

## Claims re-run

`<cases>` is `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a waiting run's questions fail against the line of the base | `trail/phases/phase-4.md` *Seen red* | `suite-line.mjs` as `de02328f0` holds it, over `test/suite-line.test.ts` with `-t 2223` | holds: 11 of 14 red, five of the six on S15 and S16 among them, where the record has four, taken before `8eefc7c0c`. The sixth, where every run before it leaves at once, passes, as the record says |
| Asking another run than the nearest, asking the next nearest late, asking the own place, no rest between two readings that could ask nothing, and passing a place that could not be asked are each red | `trail/phases/phase-4.md`, the breaks of `suite-line.mjs` | `agentic mutate scripts/suite-line.mjs` with five `--replace`, over `<cases> --reporter=verbose -t 2223 --bail 1` | holds: 5 of 5 red |
| Reading every failed connection as nobody is red | `trail/phases/phase-4.md`, the breaks of `suite-port.mjs` | `agentic mutate scripts/suite-port.mjs`, over the same cases | holds: red, and the run then stands past the turn with no sentence |
| A break in the questions begins the 2 minutes anew, a refused connection ends them and a reset one does not | `trail/rounds/round-5.md`, the close of finding 1 | The break left out, and a reset taken for a refusal, in `suite-port.mjs`; a refusal taken for no answer, in `suite-turn.mjs` | holds: 3 of 3 red, the first by the round's own case |
| A slot whose holder closes each connection at once is given up beside one that answers late | `trail/rounds/round-5.md`, the close of finding 1, `2e252f201` | The line `for (const slot of unknown) silentTries.tried(slot);` taken out of `suite-turn.mjs` | holds: red, by a case that then runs into its 60 s |
| The wait for a port that cannot be asked ends, and is said once | `trail/phases/phase-4.md`, the breaks of `suite-turn.mjs` | No bound, and the sentence said each time | holds: 2 of 2 red |
| A line of waiting runs opens far fewer connections, in the same order | `trail/phases/phase-4.md` *The count of the real path* | Ten processes that ask one slot each behind one that holds every slot for 21 s, at the launcher's own times, on ports of the probe's own, with each build's `apps/desktop/scripts` | holds in a smaller scene: 350 connections with the base's modules and 120 with the branch's, 302 and 72 of them to places of the line. The counts with 20 runs were read, since a probe lets at most 10 wait |
| Runs of both builds keep one order, and suspended runs are passed and stand in their place again | `trail/phases/phase-4.md`, the paragraph on runs that are killed and suspended | Ten processes of the two builds by turns, each asking every slot; then seven, the second and third suspended in the line and continued after the others, with each build | holds: the ten started in the order they came. The order of the seven was 1, 4, 5, 6, 7, 2, 3 with both builds, and with the branch's two starts came about 2 s later |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The comment of 2026-12-31, the line's second fault: a waiting run asks only the nearest run ahead of it, whatever becomes of the order | `apps/desktop/scripts/suite-line.mjs#joinLine` | holds: it reads the whole line as it joins and once none it knows of is left before it, and asks the nearest alone in between |
| *Done when* 1 and 2: the wait of a one-file run measured before and after, and a run that fits the free slots passes a wide one within a bound | `frame/plan.md` *Phases* and *Judgments of the run*, `frame/questions.md` Q1 | not part of this change: they are phase 3's, which waits for a person's answer to Q1. The issue stays open for them, and no text of the change says that either is done |
| What a run does once the ports are used up all the same, *Scope* item 8 | `suite-port.mjs#ask`, `#isHeld`, `#triesOf`, and their callers in `suite-line.mjs` and `suite-turn.mjs` | holds: a failed connection that is no refusal, reset or silent close leaves the port held, for 2 minutes of questions |
| #2105's order, which this change does not take back | `suite-line.mjs#isBefore` and `first`, with the runs above | holds, but for a port no question reached for 2 minutes, which `docs/testing.md`, `changelog.md` and `gaps.md` say |
| `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, on a port that cannot be asked | `suite-turn.mjs#takeSlots`, `UNASKED_MS`, `READ_AGAIN_MS` | holds, and the two say the same |
| `changelog.md`, the part on the line of waiting test runs | The modules at HEAD, with the runs above | holds: whom a run asks and when, what says that nobody holds a port, and what a suspended run ahead can cost |
| `changelog.md` and `gaps.md`, the repair of `trail/rounds/round-20.md` finding 1, which no round read | Both files at `de02328f0` and at `681e6fadb` | holds: #2221's text and this part's each stand unchanged under one title, whose first lines are true of both, and the memo has #2221's two closed rows and their lists again |

## Notes

No note.

```aicd
target: 7d3941142ab17c3786a1b10399fefe8bcdf6893d against ae2677538994053b57f936d803ceeafbc6b9350e
Verdict: cleared
```

```aicd
target: c27f6d613f9d33d6e6550d2a3f9372d5c4324a01 against de02328f058b092c94161974fbdc39cfe678dc14
Verdict: cleared
```
