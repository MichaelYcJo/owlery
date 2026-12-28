# Phase 2: 1798364829-a-chain-that-stopped-reads-as-it-is

## What this phase found

**The act is `ChainStartSubject.storeRefusal` of `apps/desktop/src/daemon/daemon-chain-start.ts`, and it writes what `refusalStored` of `apps/desktop/src/daemon/chain-restart.ts` gives.** It reads the stored chain and whether that chain runs in one step with the write, with nothing awaited between them. The frame names the holds of earlier work and of the usage limit as storing through it. The creation's start, the turn of a request, the chain a daemon's end cut and the press of "Continue chain" stored a refusal too, and store through it now. This was judged against S11, "each start whose refusal is stored".

**Whether a chain runs is read from the daemon's own list of runs, and not from the stored state.** A start whose write of the store failed leaves a chain stored `running` that no run holds. Read by the stored state, its refusal would never be stored and the chain would read as running until the daemon's end. S12 keeps such a refusal stored. The table holds each value the act decides by, beside what the step after it decides by.

| The act stores nothing where | The step after decides by |
|---|---|
| the daemon's list of runs holds the work item | the run's own end writes the chain and then leaves that list |
| the refusal is a `ChainRuns`, though the run ended before the refusal was read | nothing: the rest or the stop the run wrote stands |
| the daemon closed and the chain is stored `running` | the next daemon's load reads a chain stored `running` as cut, and starts it again (`resumeCut`) |

**A daemon that ends between the refusal and the store leaves the chain `running` in the store.** A daemon that closes meets the third row of the table. A daemon that is killed writes nothing. In both the next daemon goes on with the chain, which S10's first case shows for a close.

**What the refused start asked for is not lost.** A change of the route and a taken step are committed in the worktree's turn before either asks for its start, and the run that stands reads the route and the marks at its turns. This is read in the code of the two acts and of the run's turn, against row 4 of `frame/plan.md` *Alternatives considered*. The cases show the commit before the start and the one run after it.

**A work item that nothing runs in for now is rested from the chain as it is stored at that moment.** The turn of a request wrote that rest from the chain it had read before the start's wait, so it could write a rest over a chain that began to run meanwhile. It is a start whose refusal is stored, so the act took it over with S11. The frame did not list it.

**"Continue chain" on a stopped chain that its request holds rests through the same write.** A write of the store's file that fails there is logged, as every other write of a chain is, where the press was answered with an error before.

**No refusal is stored by another way.** The read of the source S11 asks for is this search, which prints each write of a chain in the daemon. The writes in `daemon-prerequisites.ts`, `daemon-usage-hold.ts`, `daemon-wait-word.ts` and the turn of a request that still holds write a rest or a person's stop, and each asks in the same step whether the chain runs or still rests. The others are a run's own writes, or are made where no run stands.

```
git grep -nE "chainSet\(|setWorkItem\([^)]*chain" -- apps/desktop/src/daemon
```

**Two starts at once, by who asks.** The start of the bring-up is the one start outside the repository's queue. Beside it the cases take a change of the route, a taken step, the press of each of two windows, and each start the daemon asks for by itself. A pane's own chain writes no chain of the daemon, and a press beside it is refused with its own sentence, which `apps/desktop/test/daemon-new-inspection-pane.test.ts` holds. A press refused over a run is answered "The chain of work item 1 is already running." or "The work item's chain is running already."

**No sentence or citation of the frame that this phase stands on had stopped holding.** The row of #2054 in `frame/plan.md` *Overlap with the release* says that it is built, under a line that dates the read to 2026-12-27, so it stands. The search of R3 printed no statement in a file that the merges of #2115 and #2124 added.

**R3.** The statements the frame lists are rewritten, and `apps/desktop/src/daemon/request-hold.ts` stands. The search now prints none in `daemon-chain-start.ts` and `daemon-prerequisites.ts`.

The new daemon cases were seen red against the code before the phase. The three cases of S10 and S11 read `stopped` where the chain ran. The case of two windows passes there, since the press of a stopped chain stored no refusal, and a start that does not refuse over a run shows that it can fail. Each command here ran in `apps/desktop`.

```
agentic red --timeout 1500 --from c4a370ea3 --tests "node scripts/test-in-electron.mjs test/chain-start-beside.test.ts" src/daemon
agentic red: red (exit 1 with the paths as c4a370ea3 holds them, exit 0 at HEAD ae14337cb; 0 of 1 paths did not stand at c4a370ea3, and 0 files of HEAD's were taken out; 1463.4s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1700 --replace <a start that does not refuse over a run> --tests "node scripts/test-in-electron.mjs test/chain-start-beside.test.ts -t 'press of either of two windows'"
red: the cases failed against the mutation (exit 1) (97.4s)
```

The decision was broken at each value and at each start it stores otherwise. Two breaks survived at first: a daemon's close that kept every refusal out, and a reason that ends with a period of its own. One assertion was added for each, and both then read red.

```
agentic mutate src/daemon/chain-restart.ts --replace <eleven breaks of refusalStored> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-restart.test.ts" --out <scratch>/mut-restart
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (105.9s)
```

```
agentic mutate src/daemon/chain-restart.ts --replace <the two breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-restart.test.ts" --out <scratch>/mut-restart2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (25.2s)
```

The act was broken by reading no run, by reading no close, by a refusal that is no `ChainRuns`, and by a start that does not refuse over a run. The break of the close survived, an assertion was added, and it then read red.

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1500 --replace <the four breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-start-beside.test.ts" --out <scratch>/mut-beside
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (416.4s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1500 --replace <the break of the close> --tests "node scripts/test-in-electron.mjs test/chain-start-beside.test.ts" --out <scratch>/mut-closed
red: the cases failed against the mutation (exit 1) (95.6s)
```

Each call of the act was broken by another start or taken out, and cases that stood before the phase read red. They hold S12 at each caller. `<five files>` stands for `test/daemon-wait-stop.test.ts test/chain-handover-cut.test.ts test/daemon-request-without-folder.test.ts test/chain-route-change.test.ts test/chain-handover.test.ts`, and `<six titles>` for a pattern of six of their titles.

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1700 --replace <six calls> --tests "node scripts/test-in-electron.mjs --bail 1 <five files> -t '<six titles>'" --out <scratch>/mut-callers
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (879.1s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --timeout 1700 --replace <the press that rests whatever refused it, and a folder that is gone read as a stop> --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-new-inspection.test.ts test/daemon-request-without-folder.test.ts" --out <scratch>/mut-press
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (116.4s)
```

```
agentic mutate src/daemon/daemon-prerequisites.ts --timeout 1700 --replace <the call taken out> --tests "node scripts/test-in-electron.mjs --bail 1 test/prerequisites-turn.test.ts"
red: the cases failed against the mutation (exit 1) (49.4s)
```

```
agentic mutate src/daemon/daemon-usage-hold.ts --timeout 1700 --replace <each of the two starts for the other> --tests "node scripts/test-in-electron.mjs --bail 1 test/usage-hold-turns.test.ts test/daemon-usage-hold.test.ts" --out <scratch>/mut-usage
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (207.4s)
```

```
agentic mutate src/daemon/daemon-wiring-chain.ts --timeout 1700 --replace <each hold wired to nothing> --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-prerequisites.test.ts test/daemon-usage-hold.test.ts -t '<their two titles of a refused start>'" --out <scratch>/mut-wiring
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (79.7s)
```

The phase's runs, in `apps/desktop` at `1f1013f1a`, each block holding the command and then what it printed with its exit code. `node scripts/tests-reading.mjs` printed 342 files for the changed paths: 96 of the layer `app`, which the broad gate takes, and 246 of the others. `<files>` stands for the 246. The run on the real path is S10's cases in `apps/desktop/test/chain-start-beside.test.ts`, which is among them.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
Test Files  244 passed | 2 skipped (246); Tests  2890 passed | 7 skipped (2897); exit 0
```

The two files skipped are `apps/desktop/test/role-session-resume.test.ts` and `apps/desktop/test/role-session-stopped.test.ts`, whose cases run on the person's own command line tool and only in a run that asks for them.

The new daemon file, slowed once:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-start-beside.test.ts
Tests  4 passed (4); exit 0
```

```
pnpm run typecheck
exit 0
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

Cases that drive another program:

- `apps/desktop/test/chain-start-beside.test.ts` "is refused after a change of the route": the start of the bring-up stands on the commit of the person's act being under way, shown reached by the wait for `committing.waiting()` in `beside`; the crossing of the two starts stands on both waiting for the worktree's turn, shown reached by the wait for two calls of `beginChain` in `crossing`; the reads of the store and of the runs stand on the end of both starts, which `beside` awaits; the read of the lists stands on the list that reads `running`, shown reached by the wait for it after the wait for the inspector; the daemon's close stands on the inspector at work, shown reached by that same wait; the read of the next daemon's chain stands on its rest, shown reached by the wait for `atEnd`
- `apps/desktop/test/chain-start-beside.test.ts` "is refused after a step the person took": the press stands on the step in the daemon's list, shown reached by the wait for its id; the crossing and the reads of the store as in the case before; the end of the inspector's session stands on the session at work, shown reached by the wait for `inspects()`; the read of the lists stands on the run's rest, shown reached by the wait for `rested` after `running`
- `apps/desktop/test/chain-start-beside.test.ts` "is refused at the press of either of two windows": the read of the answers stands on both presses being answered, which the case awaits; the read of the store stands on the end of the two starts, which `refused` and the case await
- `apps/desktop/test/chain-start-beside.test.ts` "stores nothing for each start that is asked for by itself": each read of the store stands on the end of both starts and of the queue's step, which the case awaits
- none in `apps/desktop/test/chain-restart.test.ts`, `apps/desktop/test/usage-hold-turns.test.ts`: functions called with values and stand-ins; `apps/desktop/test/prerequisites-turn.test.ts`: the stand-in of the act that stores a refusal, in a harness whose waits are unchanged
