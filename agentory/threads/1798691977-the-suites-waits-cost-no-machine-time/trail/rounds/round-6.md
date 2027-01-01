# Review round 6: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: c365bc42a, fixes a1aca87d8..c365bc42a
```

This round answers the two findings of round 5 and reads the fixes as code. It leaves no finding open.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: a run no longer starts out of its turn after one failed question. `apps/desktop/scripts/suite-port.mjs#triesOf` counts the time of the tries and begins it anew where more than 22 s passed since the last one, at the launcher's own times. With the nearer run standing for longer than that break, the probe asked the place once before it left and 11 times after, and started 1.03 s after it left, with a bound of 1 s. What the fix leaves is accepted by the orchestrator: where the pause between two failed questions was 22 s at most, it counts toward the 2 minutes.

The close lists what the replaced lines handled, and each kept item has a case. Its one dropped item is right to drop: a connection that is reset or closes with no line is no answer, and as one it let a port with errors and resets by turns hold a run without end. The three other clocks it names were the same fault, in the turn's port, a slot's and the 2 s of a silent holder. Each of the three breaks this round made in the wiring failed a case.

```aicd
confirms: round-5#2
```
What holds: `changelog.md` names the run that held the turn beside the run right ahead, and a connection that closes with no answer beside a refused and a reset one. S15 of `frame/design.md` now speaks of the runs of the line. The four nits of round 5 are corrected.

What matched: whether a wait can go on without end, now that a break begins the clocks anew. It takes a break in the questions, and each clock was read for what makes one.

| Clock | What the launcher does between two questions | What it would take to wait without end |
|---|---|---|
| 2 minutes for a port that cannot be asked, begun anew after a break of 22 s; in the line, at the turn and at a slot | 10 s of rest, and up to 2 s for the slowest other question | An error that stays, and the run held still for over 22 s at least once in every 2 minutes. One sleep of the Mac, one suspension or one stall adds what was counted before it and no more |
| 2 s for a holder that gives no line, begun anew after a break of 1 s; at the turn and at a slot | 20 ms, and at a slot the slowest question of the pass, which does not count as a break | A program that is no run of the suite and closes each connection with no line, and the run held still for over 1 s in about every 2 s |

A question that takes long is no break of either clock, and neither is a break in one that ends the other's count: a reset does not end the 2 minutes, and an error that ends the 2 s is counted by the 2 minutes. A run that waits behind an earlier one begins them anew once for each time an earlier run stands before it again, and a run that comes later never stands before it. A refused connection ends both, and says that nobody listens. For both to begin anew without end by it, a program has to hold the port without listening on it while errors come by turns. Nobody was found to pay for one of these states, so none is a finding.

What matched: whether what worked before still works. Real processes of both builds, nine behind one that holds every slot, kept their order through kills, suspensions and resumes, no two held every slot at once, and each that was not killed started and ended. The same held with three of ten connections of each process of the target failing at random. The launcher of the target itself stood in the machine's own line for 227 s behind runs of other work items, started, and passed the files of the line, the turn, the slots and the ended runs.

What matched: whether the tests protect the change. The cases of the pass fail with the clock's break too short, with a late close counted as a break, and with a reset taken for an answer.

`node apps/desktop/scripts/case-candidates.mjs --new` and `node scripts/file-sizes-notice.mjs --grew`, both against `origin/release/next` at `e0c95e242`, named nothing, so there is no line to judge.

Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts`. Their changed cases call `takeSlots` in the case's own process, against servers of the case's own.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A wait of the launcher's own length, over 2 minutes, with an error that stays, with errors and resets mixed at random, and with the run suspended for 40 s in it. The session's permission check refused the probe, and this round took it in no other way. What is known instead is the build's cases on short times, the clock alone, and the reading above | `apps/desktop/scripts/suite-turn.mjs` | the orchestrator, where it wants the run |
| The whole suite and the typecheck | the tree at the target | the broad run |

## Probes

Each ran on ports of its own between 21000 and 28100, with at most 10 runs waiting at once and errors by a stand-in connection. The probes of the first three rows read the ports in `TIME_WAIT` once a second, and the most the first two saw, other programs' among them, was 1,741. The fourth, one run that opened a few tens of connections, did not read them. `<scratch>` is this round's scratch folder, with a clone at the target and `apps/desktop/scripts` of `786e80b0d` from `git archive`.

| Command | Result |
|---|---|
| `node test_tmp_order.mjs <scratch> 8 11 0`: eight lines of nine processes behind one that holds every slot, with the modules of `786e80b0d` or of the target at random, up to two killed and two suspended and continued | 8 of 8 in order, no two holding every slot at once, none left waiting |
| `node test_tmp_order.mjs <scratch> 4 23 0.3`: the same with the target's modules behind a holder of either build, three of ten connections failing with `EADDRNOTAVAIL` at random | 4 of 4 as above |
| `node test_tmp_standins.mjs <scratch>`, part 5: ten runs, each asking every slot, behind one that holds them, connections counted | `at the base:` 559. `at the target:` 183, as in round 5. The order was the same |
| `node test_tmp_again.mjs <scratch>`: round 5's first probe with the nearer run standing for 2.5 s, a break of 0.4 s and a bound of 1 s | The place was asked once while the nearer run stood. The run started 1,029 ms after that one left, at its twelfth question |
| the same, the clock alone on a clock of the probe's: a question each 12 s, a break of 22 s, a bound of 120 s | It ends after 120 s with no gap, 126 s with 15 s of gap each minute, and 138 s with 21 s each minute. It does not end with a gap of 40 s each minute or of 23 s in every 110 s, and ends after 120 s with one of 23 s in every 125 s |
| `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts test/suite-turn.test.ts test/suite-ended-runs.test.ts` | 93 passed, after 227 s in the machine's line |
| `agentic mutate apps/desktop/scripts/suite-turn.mjs --replace …` with `--tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --reporter=verbose -t 2223 --bail 1"`: the break set to one `readAgainMs`; the end of a question at the turn not noted; a reset taken for an answer | 3 mutants, 3 red, by "takes the holder of the turn and of a slot for a suspended run once no question reached it", "goes past a program that takes each connection to the turn or a slot and closes it late with no line" and "ends its wait for a holder it cannot ask also where that holder resets a connection between two such errors" |
