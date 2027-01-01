# Review round 8: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: cad1952c0, fixes bfc72ad31..cad1952c0
```

This round answers the two findings of round 7 and reads the fixes as code. It leaves no finding open.

## Findings

None.

## Confirmations

```aicd
confirms: round-7#1
```
What holds: the case "asks each run that comes to the turn while it stands in the line" no longer counts a question meant for the first holder. It passed 12 of 12 by itself, where round 7 had it fail 12 of 12, and still fails with the try at the first answer taken out. The pass read the other cases for the same fault and changed one more, "closes the connection to a silent place". That one still fails where the answer of such a place is left open. The three files of the launcher's logic passed 12 of 12 runs, 91 cases each, one at a load of 41 and eleven at 120 to 129, on a Mac of 10 cores.

```aicd
confirms: round-7#2
```
What holds: a run that the system is too short to give a port waits, where it started at once without its slots. The fix differs from round 7's in two points, and both stand:

- One sum of 2 minutes over the place, the turn and the slots, where round 7 counted by port. It bounds the whole wait: with the place and the turn short at once and for good, the run started after its bound and one try of the turn.
- A slot that cannot be bound does not end the pass, so a run that gets enough others starts. A run of one slot is then not held up by one failed bind.

The close lists the paths into and out of the unit with their cases, and each of the six breaks this round made in them failed a case.

What matched: a shortage that comes and goes. Ten runs on four slots, with the error at every port for 20 to 77 % of the time, each got what they asked. Never more than four slots were held, and none started without its slots. Each rest counts as a whole one however short the shortage was, so at the launcher's own times the thirteenth failed try of one wait starts the run without slots. `gaps.md` names that a shortage that comes back after 2 minutes in all does so. It takes twelve tries that met one within one wait, and nobody was found to meet that.

What matched: a run that is suspended in the wait. Processes stopped for 4 s at the place, the turn and a slot, with a bound of 2 s, went on waiting and started with their slots once the system had room.

What matched: a run with the turn that keeps it. Where it is short before it chose its spare slots, the runs behind wait with it, and it started 4 ms after the shortage ended and the one behind it 1 ms later. Where it had chosen, a small run started beside it during the shortage. Neither lasts past the 2 minutes. While it is short it asks no holder of a slot, so it learns of a suspended one only afterwards. That costs those same 2 minutes at most.

What matched: `ENOBUFS` at the place alone and for good. The run goes on with no place after its bound, takes the turn and waits for its slots, beside nobody.

What matched: a wait that is woken again and again, by holders that close each connection after 5 ms. The run tried its short slot 37 times in 2 s with rests of 60 ms, so it does not spin, and ended at its bound.

What matched: whether what worked before still works. The scenes of round 7 with real processes gave what they gave there, with the wide run at most 0.02 s after the run it waited for where it was not suspended itself. The probe counted more than ten slots held in one of the four hand-overs. A second run of eight that printed the times counted one more. There the earlier run had ended 7 ms before the next one started, and the probe learned of its exit 22 ms after it ended. The fault is the probe's.

What matched: both editions of `docs/testing.md` say one thing in the new sentences, and it is what the code does. `changelog.md`, the new row of `frame/plan.md` *Judgments of the run* and the new row of `gaps.md` hold too. *Scope* item 8 and its row of *Rule changes* hold but for the nit below.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines, both `gated`, in `apps/desktop/test/suite-turn.test.ts`. The range changes neither case:

- "starts a run of one file beside a run of the layer's every file, and a second such run says which run holds the slots it waits for": it stands. It needs a slot more than a run of a whole layer asks, which the Mac of the gate has, and it holds the sentence with real launchers.
- "holds the turn while it waits for many slots, and a later run of one file starts beside it": it stands for the same reason, and it alone starts, kills and replaces a launcher on a spare slot.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none in `apps/desktop/test/suite-spare.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts`, whose changed cases call `takeSlots` in their own process, with errors a stand-in gives.

## Nits

| What differs | Location |
|---|---|
| "for want of the system's memory" stands for three codes, and `ENFILE` says that no more files can be open. The code, the documents and the changelog name both | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md` *Scope* item 8 and *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real shortage of the Mac passes within the 2 minutes. This round gave the error by a stand-in alone | `apps/desktop/scripts/suite-port.mjs#UNASKED_MS` | the orchestrator, from the next run that says it cannot bind |
| The run of S8 with the branch's launcher on the machine's own ports | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md` | the orchestrator, before the preflight |
| `test/suite-turn.test.ts` and `test/suite-ended-runs.test.ts`, which start real launchers. This round's run of them stood in the machine's own line for 7 minutes behind runs of other work items, and was ended there. Round 7 had them pass with its own form of the fix | the tree at the target | the broad run |
| The whole suite and the typecheck | the tree at the target | the broad run |

## Probes

Each probe ran on ports of its own, with at most 10 runs waiting at once, and began at a 1-minute load under 40. Each read the ports in `TIME_WAIT` once a second, and the most any saw was 1,396. `<scratch>` is this round's scratch folder, with a clone at the target.

| Command | Result |
|---|---|
| `node short.mjs 41000`, `takeSlots` on four slots with rests of 60 ms and a bound of 2 s: the error on and off at every port; at a wide run's slots while another waits behind; at the place, the turn, both and every port for good; at the place for 1.3 s and the turn for 2.6 s; while holders close each connection | As under *Confirmations*. The one that stays ended after 2.05 to 2.07 s, and at the place alone the run waited on for its slots |
| the same, its last scene: a process stopped for 4 s in its wait at a slot, the turn and the place | Each held its 2 slots at the end and said once that it cannot bind |
| `node busy.mjs 43000`: the error at a wide run's slots after it named its spare one | A small run started beside it, and it took its three slots once the error ended |
| `node test_tmp_spare.mjs <scratch>`, round 7's scenes with real processes and three builds | As in round 7. One of four hand-overs, and one of eight in a second run, read as a fault that is the probe's |
| `node scripts/test-in-electron.mjs test/suite-spare.test.ts test/suite-turn-slots.test.ts test/suite-line.test.ts`, 12 times, and `test/suite-spare.test.ts -t 'asks each run that comes'`, 12 times | 12 of 12 with 91 passed, and 12 of 12 |
| `agentic mutate apps/desktop/scripts/suite-turn.mjs --replace …` over those three files: the wait for a slot not woken; a suspension counted; the wait not said at the start; no wait at the turn; the slots kept with no turn; no try at the first answer of a run that comes to the turn | 6 mutants, 6 red |
| `agentic mutate apps/desktop/scripts/suite-line.mjs --replace …`: no second try at a place; the late answer of a silent place left open; the silent places left open as a run leaves the line | The first two red. The third survived. The range does not touch that line, and what it saves is an idle connection |
