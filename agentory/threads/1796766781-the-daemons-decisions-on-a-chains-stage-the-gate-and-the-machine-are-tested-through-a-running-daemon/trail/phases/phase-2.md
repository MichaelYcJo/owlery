# Phase 2: 1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon

## What this phase found

The phase started from `db99bfac`, phase 1's last commit. Its build commits are `cca61ecb` and `a361a454`.

**The frame holds, with the departure below (read).** These hold for what the phase built:

- *Scope* items 2 to 4 and 7, with phase 2's part of items 5 and 6;
- A1 to A3, A5, and H1 to H3;
- the chosen rows of `frame/plan.md` *Alternatives considered*.

`daemon.ts`, `daemon-chain-run.ts`, `daemon-handlers.ts` and `gate-outcome.ts` change by no line. The departure is one sort of G5 that the body overturns, in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/gate-stage.ts` holds what the gate's stage decides, and `GateSubject` calls each decision where it decided inline before.** The decisions are:

- `gateInputUnread`, the sentence of a check's input not read;
- `gateWaiting`, the stage listed while the gate waits for its turn, and the chain's sentence with it;
- `gateRereadOwed`, whether the head is read again once a waited turn comes;
- `gateRereadRefused`, the failure and the sentence where that read refuses;
- `gateUnstarted`, whether the command starts on the turn given, or the stage fails with `GATE_STOPPED_BEFORE_START`;
- `gateUnstartedStage`, the stage that waited as it fails;
- `stopKept`, the stop kept where two arrive;
- `gateEnded`, the stage as it ends, and the state and the stop its ledger entry names;
- `gateAfterFirst` and `gateAfterSecond`, whether a second run is owed and the sentence the chain stops with.

`GateSubject` keeps all of these, in their order:

- every read of `gateOwed`, the shell's environment and the work item's place;
- the turn, the command, each listing, the ledger entry, the output, the record and the notes file's removal;
- the gate's place in `gates` from its ask on.

The gate lists its stages through `chain/store.ts#withNewestStage` and `#withStageReplaced`, which phase 1 added (*Scope* item 2). `daemon-pull-request.ts` still lists as before (*Scope* Out).

**The machine's two decisions join the modules of their subjects (*Scope* item 4).**

- `keep-awake.ts#keepAwakeTaken` decides whether a `setKeepAwake` takes its choice.
- `machine-turns.ts#loadTimerMove` decides whether the load's reading timer starts, stops or stays.

`MachineSubject` keeps the store's write, the hold's settle, the broadcast and the timer, in their order. One read moved earlier: `takeKeepAwake` reads the stored choice (`KeepAwakeStore.get`, a value in memory) before it calls `keepAwakeTaken`. Before the split it read the choice only after the first two clauses held. That read writes nothing and sends nothing, so no effect moves.

**The choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- *The names, the arguments and the shape of the values.* `gateUnstarted` takes the turn itself and hands it back where the command starts. So `gateRun` reads the turn's load from the value the decision returns, and needs no cast of a turn that may be null.
- *Where the passed arm sits.* `gateAfterFirst` takes a failed first run only, and the passed arm stays in `runGate` as `if (first === null) return;`. So the subject needs no second check of `first` to hand it to `gateAfterSecond`.
- *The ended stage's fields.* The gate keeps `withoutPid` in the subject, as phase 1's stage does.
- *The cut cases' titles.* Each cut case keeps its title.

### H1: the sorting record of the part

#### `apps/desktop/test/chain-gate.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "stops the chain as before where" | cut | `chain-gate.test.ts` (`daemon`); `gate-stage.test.ts` (`logic`) | `apps/desktop/src/daemon/gate-stage.ts#gateAfterFirst`, `#gateAfterSecond` | The calls hold whether a second run is owed, and the sentences of one failed run with the machine calm and of two failed runs. The cut takes out the assertion that composed the two runs' sentence from `stoppedSays` and `twiceFailedWhy`. What stays reads every effect: the calm chain's sentence, two stages listed and two ledger entries, the second run alone, and no record in either worktree. It also reads the chain's sentence of the two runs once, word for word. Two wiring mutants are red over the cases that stay. One hands the first run as owed no second run, and the other hands the second run's failure in place of the two runs' sentence (mutants 10 and 11 below). |
| "ends the ask of a gate" | kept | `chain-gate.test.ts` (`daemon`) | `apps/desktop/src/daemon/gate-stage.ts#gateUnstarted`, `#gateRereadOwed` | It pins #1058's second order, which W3, W5 and W6 below show. |
| "keeps what first stopped a command" | kept | `chain-gate.test.ts` (`daemon`) | `apps/desktop/src/daemon/gate-stage.ts#stopKept`, `#gateEnded` | The calls hold the stop kept and what the ledger entry names. Every assertion of the body reads an effect: the chain's sentence, the stage's exit code of a group the kill ended, the entry's `stopped: "limit"`, and the processes gone. None is a value a call returns, so the case runs whole. The handing of the kept stop is pinned: mutant 6 below, a stop that takes the place of the first, is red at the base and at this commit. |
| "starts no command where the key" | kept | `chain-gate.test.ts` (`daemon`) | - | Its decision is `gateOwed`'s, which reads the configuration at the head (G4). The case's fact is the commit between two stages that takes the key's command away. |
| "starts no command where the head" | kept | `chain-gate.test.ts` (`daemon`) | - | Its decision is `gateOwed`'s read of git while the records are read, which the case holds with a held git. |
| "gives the command `OWLERY_GATE_NOTES`, a file" | kept | `chain-gate.test.ts` (`daemon`) | - | Its fact is the file outside the worktree that the command writes and the daemon removes after each run. The reader's refusal is `recordGate`'s. |

#### `apps/desktop/test/heavy-run.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "reads the load the daemon is" | cut | `heavy-run.test.ts` (`daemon`); `machine-turns.test.ts` (`logic`) | `apps/desktop/src/daemon/machine-turns.ts#loadTimerMove` | The call holds each of the timer's three moves. The cut takes out the 200 ms wait at the daemon's start, which read that no timer runs while no turn is asked. What stays is one run that reads while a turn is held and waited for, and reads nothing for 200 ms once none is. These two mutants are red at the base and at this commit, over this file with `daemon-machine-awake.test.ts`: the subject handing the queue as always asked (mutant 4), and the timer as never running (mutant 6). The mutant that hands the reading of the load as always given survives at both (mutant 5, *Unpinned places*). |

#### `apps/desktop/test/daemon-machine-awake.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "tells no client and writes no file for" | cut | `daemon-machine-awake.test.ts` (`daemon`); `keep-awake-store.test.ts` (`logic`) | `apps/desktop/src/daemon/keep-awake.ts#keepAwakeTaken` | The call holds each refusal: a choice that is none of the three, an absent one, the one that stands, and a daemon that can hold nothing. The cut takes out the daemon's sends of `sometimes` and of no choice. What stays sends the choice that stands, `working`, and reads no client told, no file written and no hold taken. It then reads the choice `never` taken, told to both clients and written. The refusal of the choice that stands is the arm that reads the subject's handing of the stored choice. These three mutants are red at the base and at this commit: the stored choice not handed (mutant 1), the hold handed as possible always (mutant 2), and the choice taken raw (mutant 3). |

### Departures from the frame

- **G5 sorts "keeps what first stopped a command" `cut`, and the body makes it `kept`** (H1 above). G5's part that stays is the time limit's stop followed by a `stopGate` while the kill is pending, with the entry's `stopped: "limit"` and the sentence read. The body's other two assertions are the stage's exit code and the processes gone. Both are effects of the kill, and no call returns either. So a cut would narrow a kept case and move nothing.

### H3: the mutation and order account (executed)

**`gate-stage.ts`.** At `cca61ecb`, in `apps/desktop`: `agentic mutate src/daemon/gate-stage.ts --tests "node scripts/test-in-electron.mjs test/gate-stage.test.ts --bail=1"` with 29 `--replace` pairs printed `29 mutants, 28 red, 1 SURVIVED`. The mutants take out or change each of these:

- `gateInputUnread`'s check and its find;
- `gateWaiting`'s no-wait return, its cut of the command, its `waits`, its start, its first-run sentence and its input's sentence;
- each clause of `gateRereadOwed`;
- `gateRereadRefused`'s trim and its check;
- each clause of `gateUnstarted` and its check;
- `gateUnstartedStage`'s `waits`, its cut and its end;
- `stopKept`;
- `gateEnded`'s state, its exit code, its output, its stop and its failure;
- `gateAfterFirst`'s second run and its check;
- `gateAfterSecond`'s two runs' sentence and its passed arm.

The survivor was `gateAfterFirst`'s check, since every case of the stopping arm passed the broad gate. `a361a454` adds a call with the check `lint` for each of the two sentences. The two mutants of the check then ran again: `2 mutants, 2 red`.

**`keep-awake.ts#keepAwakeTaken`** (`test/keep-awake-store.test.ts`, 4 pairs) printed `4 mutants, 4 red`. The mutants are:

- each of the three clauses taken out;
- the standing choice given back.

**`machine-turns.ts#loadTimerMove`** (`test/machine-turns.test.ts`, 6 pairs) printed `6 mutants, 6 red`. The mutants are:

- each clause of the start taken out;
- each clause of the stop taken out;
- the stop taken out.

Each case written new was first seen red against the tree before its function existed. `gate-stage.test.ts` failed at its import. The two calls of `keepAwakeTaken` and `loadTimerMove` failed with `is not a function`.

**G8's W1 to W6, written against `gateRun` at `a361a454`.** Each ran alone over `chain-gate.test.ts` and `daemon-gate.test.ts` whole: `agentic mutate src/daemon/daemon-gate.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-gate.test.ts test/daemon-gate.test.ts"`.

| Mutant | Written as | Result |
|---|---|---|
| W1 | `gateUnstarted` handed `false` for the stop | survived: 24 passed |
| W2 | `gateUnstarted` handed a turn where none came | survived: 24 passed |
| W3 | both handed so: no check before the command starts | red: "ends the ask of a gate" at `chain-gate.test.ts:323`, the stopped work item's chain never reading stopped. Also red: "stops the chain with a sentence that names `lint`" at `:627` |
| W4 | the gate held in `gates` only once its turn comes | red only at `chain-gate.test.ts:32`, the world's `beforeAll` that timed out after 10 s: 5 passed and 19 skipped, and no case's line was reached |
| W5 | a ledger entry entered for the run that never started | red: "ends the ask of a gate" at `chain-gate.test.ts:340` |
| W6 | the head not read again once a waited turn comes | red: "ends the ask of a gate" at `chain-gate.test.ts:333` |

So the second order reads after the split as G8 read it at the base:

- The command, the ledger entry and the record are pinned (W3, W5 and W6).
- A stop that arrives as the turn is given is unpinned (W1 and W2).
- The gate's place in `gates` from its ask on is pinned by no case's line (W4).

The three are #1074's places. This run adds nothing to them.

**The subject's handing, the same wiring mutants at the base (`db99bfac`) and at this commit (`a361a454`).** Each batch was written in its own commit's code to the same effect. The gate's batch ran over `chain-gate.test.ts` and `daemon-gate.test.ts` with `--bail=1`. The machine's batch ran over `heavy-run.test.ts` and `daemon-machine-awake.test.ts` with `--bail=1`, each with the test files of its own commit. A batch names no case.

| # | What it changes | Base | Commit |
|---|---|---|---|
| 1 | the input's sentence handed as none | red | red |
| 2 | the waiting stage not listed | red | red |
| 3 | the waiting sentence of a first run handed to a second | red | red |
| 4 | the waiting stage listed with no bound | survived | survived |
| 5 | the stage that waited not failed in the list | red | red |
| 6 | a stop that takes the place of the first | red | red |
| 7 | the ledger entry handed no stop | red | red |
| 8 | the ledger entry handed `finished` | red | red |
| 9 | the ended stage handed no exit code | red | red |
| 10 | the first run handed as owed no second | red | red |
| 11 | the two runs' sentence not handed | red | red |
| 12 | the running stage listed with no bound | survived | survived |
| 13 | the unstarted stage handed another failure | red | red |
| 14 | the failure of the head's second read kept with its full stop | survived | survived |
| 15 | the ended stage listed as finished | red | red |
| M1 | the keep-awake choice's standing not handed | red | red |
| M2 | the hold handed as possible always | red | red |
| M3 | the choice taken raw | red | red |
| M4 | the queue handed as always asked | red | red |
| M5 | the reading of the load handed as given always | survived | survived |
| M6 | the timer handed as never running | red | red |

The base printed `15 mutants, 12 red, 3 SURVIVED` and `6 mutants, 5 red, 1 SURVIVED`, and this commit printed the same counts.

- **No survivor at this commit was killed at the base**, so no daemon case comes back.
- **The four that survive at both, and W1, W2 and W4,** are written with their lines to `for-1074.md` in this phase's scratch folder, for the orchestrator. Nothing is posted.

At the base, the second machine mutant takes out the clause of the hold. The third keeps only a check that the choice is present, so it takes a choice that is none of the three. At this commit that validity check stands inside `keepAwakeTaken`, whose logic case pins it. No handing can take it out alone, so the third mutant at the commit hands the choice raw.

### Unpinned places

These are at both commits, executed over the files named above:

- **mutant 4**, the waiting stage's bound;
- **mutant 12**, the running stage's bound;
- **mutant 14**, the trim of a waited gate's failure where the second read of its head refused it;
- **M5**, the load timer's check of a reading given;
- **W1, W2 and W4**, as G8 names them.

None is a wiring fact of a case this phase moved or cut, since each survives at the base too.

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `db99bfac` before the change and at `a361a454` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. Other worktrees' suites ran on the machine throughout, and the loads before stood near 27 to 31, the 5-minute figure above 40.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `chain-gate.test.ts` (19 tests, then 19) | 26.91 | 60.1 | 22.66 | 38.8 | 0.65 |
| `heavy-run.test.ts` (5, then 5) | 29.99 | 8.4 | 12.60 | 8.6 | 1.03 |
| `daemon-machine-awake.test.ts` (9, then 9) | 28.58 | 1.9 | 12.42 | 1.7 | 0.91 |
| `keep-awake-store.test.ts` (3, then 4) | 30.77 | 0.007 | 22.66 | 0.003 | - |
| `machine-turns.test.ts` (11, then 12) | 30.77 | 0.139 | 22.66 | 0.110 | - |
| `gate-stage.test.ts` (new, 7) | - | - | 22.66 | 0.003 | - |
| `daemon-gate.test.ts` (unchanged, 5) | 26.19 | 15.3 | 14.09 | 8.3 | 0.54 |

| Source file | Lines at `db99bfac` | Lines at `a361a454` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-gate.ts` | 400 | 405 |
| `apps/desktop/src/daemon/daemon-machine.ts` | 505 | 505 |
| `apps/desktop/src/daemon/gate-stage.ts` (new) | - | 91 |
| `apps/desktop/src/daemon/keep-awake.ts` | 122 | 132 |
| `apps/desktop/src/daemon/machine-turns.ts` | 230 | 237 |

`daemon-gate.test.ts`, which the phase did not change, ran in 0.54 of its time before, under loads that fell by half. `chain-gate.test.ts` holds the same 19 cases, less one assertion, and fell by 0.65. So the load explains a fall of that size. `heavy-run.test.ts` lost a 200 ms wait and took 0.2 s longer. The phase claims no saving.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `a361a454`.

- **The listed set.** `node apps/desktop/scripts/tests-reading.mjs` over the 11 paths `git diff --name-only db99bfac HEAD` printed names 232 test files: 38 of `logic`, 56 of `process`, 60 of `daemon`, 34 of `pty` and 44 of `app`. The 188 files outside `app` ran together, under a load of 13.81 before and 40.00 after: `node scripts/test-in-electron.mjs <188 files>`, exit 0, `Test Files 186 passed | 2 skipped (188)`, `Tests 2407 passed | 5 skipped (2412)`. The 44 built-app files did not run (`gaps.md` *Not verified*).
- **Each changed or added test file alone, before and after (H2):** each passed, and so did `daemon-gate.test.ts` before and after.
- **The changed `daemon` files, slowed with `OWLERY_TEST_SLOW=1`:** each exited 0.
  - `chain-gate.test.ts`: 19 tests in 140.0 s. The reporter's notice names it past the `daemon` layer's budget of 60 s at 143.8 s, a figure that fails nothing. No slowed run was taken at the base.
  - `heavy-run.test.ts`: 5 tests in 9.5 s.
  - `daemon-machine-awake.test.ts`: 9 tests in 3.3 s.

  No `pty` file changed.
- **`pnpm run typecheck`:** exited 0 at `a361a454`.
- **`node apps/desktop/scripts/citations.mjs`,** run from the repository's top: printed "Each citation of a unit names a file that declares it." and exited 0.
- **`node scripts/file-sizes-notice.mjs --grew db99bfac`:** printed that no file grew past the guide of 800 lines.
- **The broad gate:** not run. It is the orchestrator's.
