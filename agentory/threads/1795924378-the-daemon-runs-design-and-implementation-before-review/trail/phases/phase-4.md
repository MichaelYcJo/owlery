# Phase 4: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `6ff8e388`, the judgment of the fold after phase 3. The coordinates *Scope* item 8 builds on hold there (read): `shared/protocol.ts:690#ChainStage` stores no process id; `chain.ts:2539#chainRead` reads a chain stored `running` as `stopped` with its working stage `failed` with `chain.ts:2526#DAEMON_ENDED`; `repositories.ts:378` reads each chain through `chainRead`; the leave at the daemon's start stands at `daemon.ts:844`, past the `:823` *Grounding* names at `c5efdf53`; `daemon.ts:1217#queueChange` starts nothing after the close; `runStage` (`daemon.ts:5404`) lists a working stage with no process id, and the gate's working stage (`daemon.ts:5886`) holds its run alone; `adapters/claude.ts` gives the CLI's `pid`, which leads its own process group, and `gate.ts#startGate` gives the shell's, which leads the command's.

Seven statements of the frame do not hold against what the phase built, or leave out what it had to decide. None stands in a file this phase writes, so the hand-back names each for the fold:

1. *Scope* item 8, `## Rule changes`' operation on `docs/architecture.md` *What a session survives* and `frame/plan.md` *Technical context* read a stored process as the stage's own "where `ps -o lstart=` names a start no earlier than the stage's `startedAt`". The build also takes it as another's where it started more than `chain.ts#CUT_START_WITHIN_MS`, one minute, after the stage. After a restart of the machine every process starts after every stored stage, so a process id the system gave again would pass the frame's check, and the next daemon would send `TERM` and `KILL` to a stranger's process group. A session's process starts within seconds of the stage's `startedAt`, which the queue's start moves to the session's start, and a gate's shell at once. Judged against *Scope* item 8's own aim, that a process whose start shows it is another's is not signalled.
2. *Scope* item 8 stores the process id "when the session starts". The build stores the broad gate's too: its shell leads the command's process group, which a crash leaves running as it leaves an agent, and a chain started again would run a second gate beside it on the machine's turn. Judged against *Data & interfaces* ("the stage's process id while it works") and `docs/architecture.md` *Code runs the order, the orchestrator judges*, where heavy commands take their turn one at a time.
3. *Data & interfaces* gives `pid?: number | null` and `cutAtLoad(): number[]`. The build has `pid?: number`, absent wherever no process runs for the stage, so a stage that ended or never held a process reads as an earlier build's did, and `cutAtLoad(): readonly number[]`, the store's own list with no copy.
4. *The words* gives no sentence for a cut chain whose start the next daemon refuses. The build words it `chain.ts#cutNotResumedSays`: "The chain did not start again after the daemon's end. <Reason>.", as `notResumedSays` and `notRestartedSays` word their refusals.
5. *Scope* item 8 gives the cut stage's ledger entry `state`, `stopped` and `usage`, and not its end. The build ends it at the next daemon's clock where that daemon ended the stage's process, which ran until then, and at the stage's start where no process of it ran, so the time the machine was off is not drawn as the stage's on the sheet. The entry names no account and no model, which the next daemon does not know.
6. *Scope* item 8 and *Alternatives considered* row 5d start every cut chain as a whole run. A chain `judgeRoute` started runs the judgment of the route alone (`routeOnly`), and `frame/plan.md` *Judgments of the run*, the row of 2026-11-29, carries that judgment alone through a resume. Cut during that judgment, the chain is started again as a whole run: on a creation with nothing built whose routing names the person's own session, the run rests after the judgment as `routeOnly` would; on a picked branch that holds a build, it would go on to the rounds. The build does not carry `routeOnly` through the cut, since no stored field says which start began a run and *Alternatives considered* row 5e rejected storing one; `gaps.md` *Not done* holds it.
7. `frame/plan.md` *Technical context*, the failure scenario, says `resumeCut` treats a stage with no `pid` as one whose process it cannot read and cannot signal, and that "such a chain is not started again, and its line says the daemon ended while the stage ran, as today". *Scope* item 8 starts the chain after the process's end "where the cut stage's stored `pid` runs", and starts it either way. The build follows *Scope* item 8: a cut stage with no `pid`, as a daemon of an earlier build or an adapter that runs no process of its own leaves it, is signalled nothing, entered where the ledger holds no entry of it, and its chain starts again. `test/chain.test.ts`'s case of a chain started again after a close, on the fake adapter, holds it.

`frame/plan.md` *Phases* row 4 names `test/ledger.test.ts` and `test/inspection-sheet.test.ts`: the phase changed neither `ledger.ts` nor `inspection-sheet.ts`, and the entry it writes takes the existing form, which `test/ledger.test.ts`'s entry `stopped: "daemon"` with `usage: null` and `test/inspection-sheet.test.ts`'s "Stopped with the daemon" and "No cost reported" already hold (read), so the two files ran as runs of that form and gained no case. The row names no command for `test/chain-gate.test.ts`, whose cases of a working gate and of a daemon closed while a gate ran the phase changed; it ran under its suite's command (below).

### Decisions settled while building

- **`resumeCut` takes the queue of changes at the daemon's start, queued in the constructor for each work item `cutAtLoad` names, after the leave.** The process is ended inside that step, so a chain cut twice in a row finds its old process ended before its stage starts again; a close during the wait for the group's end waits no longer, and a step queued after the close starts nothing. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges* and #513's rule that every step of `Daemon#changing` goes through `queueChange`.
- **The cut stage is the chain's newest stage where it reads `failed` with `DAEMON_ENDED` and no end.** A chain cut between two stages has none, and its newest stage, whose end the ledger already holds, is neither signalled nor entered. The ledger is read for an entry of the work item with the stage's kind, round and start, so a stage the closing daemon entered (`close` enters each working session) gets no second entry.
- **The stage's process id is cleared through the store alone, not `chainSet`.** `chainSet` gives a stopped work item with no batch a request of its own, so clearing the id through it would make the cut hand-over leave the request the leave at the start kept for it. A refused start stops the chain through `chainSet`, and the work item then leaves its request as any stopped one does (*Alternatives considered* row 3f).
- **A work item nothing runs in (`whyNoRun`), such as an archived one, is left as the load read it**: its process is still ended and its stage entered, and the chain keeps "The daemon ended while … ran.".
- **The leave at the daemon's start now serves only a chain stored `stopped` in a request that no write of `chainSet` left**, such as one whose batch a person removed after its stop. `test/chain.test.ts`'s case of #53's leave, which stored chains `running`, now stores them `stopped`, and its title says so; a chain stored `running` keeping its request is `test/chain-handover.test.ts`'s.
- **`ps` runs as `/bin/ps -o lstart= -p <pid>` under `LC_ALL=C`**, so the month names are English whatever the person's locale. An exit of 1 with nothing printed is a process that does not run; any other end is a start it could not read, which `cutStageRuns` reads as running.
- **Cases of the change that contradicted it were rewritten in place**: `test/chain.test.ts`'s case "reads a chain stored running as stopped at the daemon's start … no stage starts" is now the case of the chain started again with no second ledger entry; `test/chain-gate.test.ts`'s case of a daemon closed while a gate ran now holds the stored shell's id and the gate run again with no second entry, and its two cases of a working gate hold a `pid`.

### Seen red, and each unit broken

The new cases of `test/chain.test.ts` and `test/repositories.test.ts` ran at `6ff8e388` with their code missing (executed): the read-back stage lacked `pid`, and `cutStageRuns is not a function`, `store.cutAtLoad is not a function`. The new cases of `test/chain-handover.test.ts` ran in a worktree of `ba06b45a`, the store's commit before the daemon's, under the scratch directory, with the new file copied in (executed): the three cases of a cut build timed out waiting for a build stage that holds a process id, the case of a request read `[ 2, 1 ]` where it expected one request for both, and the case of a refused start timed out with the chain at "The daemon ended while the frame stage ran."; the case of a chain stored stopped passed there, and its red is the break of `cutAtLoad` below. The case of `cutNotResumedSays` failed in the same worktree with `cutNotResumedSays is not a function`. The case of the minute's bound in `cutStageRuns` is shown red by removing that bound alone (mutant 2 below). The two cases of a newest stage that ended and of an archived work item were written after their code; their red is the breaks they were written for (below).

`agentic mutate` ran each break with the phase committed (executed):

| Unit | Break | Cases | Verdict |
|---|---|---|---|
| `chain.ts#cutStageRuns`, no earlier than the stage's second | removed | `test/chain.test.ts -t 'Scope item 8'`, at `85792175` | red |
| `cutStageRuns`, within a minute of the stage | removed | the same | red |
| `cutStageRuns`, ps naming no process | read as running | the same | red |
| `cutStageRuns`, a start ps printed in another form | read as none | the same | red |
| `cutStageRuns`, the stage's start rounded down to its second | not rounded | the same | red |
| `chain.ts#chainOf`, a stage's `pid` | dropped | the same | red |
| `chainOf`, `pid` above 0 | 0 kept | the same | red |
| `chain.ts#cutNotResumedSays` | "The chain did not start again." | the same | red |
| `repositories.ts`, the load's list of cut chains | every chain | `test/repositories.test.ts -t 'Scope item 8'` | red |
| the same | none | the same | red |
| `RepositoryStore#cutAtLoad`, a copy of the list | the list itself | the same | survived; the copy was removed for a read-only list (`e2bdae80`) |
| `daemon.ts`, the leave at the start passes over a cut chain | not passed over | `test/chain-handover.test.ts -t 'Scope item 8'`, at `52b517f2` | red |
| the constructor queues `resumeCut` | not queued | the same | red |
| `Daemon#endCut`, `TERM` | not sent | the same | red |
| `endCut`, `KILL` after the wait | not sent | the same | red |
| `endCut`, `cutStageRuns` | not read | the same | red |
| `resumeCut`, the ledger's entry | not written | the same | red |
| `resumeCut`, the entry's end where a process was ended | the stage's start | the same | red |
| `resumeCut`, the entry's end where none was | the next daemon's clock | the same | red |
| `resumeCut`, the stage's process id cleared | kept | the same | red |
| `resumeCut`, a refused start's sentence | `notResumedSays` | the same | red |
| `runStage`, the process id held once the session started | not held | the same | red |
| `runStage`, the ended stage keeps no process id | kept | the same | red |
| `runGate`, the ended gate keeps no process id | kept | the same | red |
| `resumeCut`, the newest stage read as cut only where it failed with the daemon's end | any newest stage | the same | survived; then red at `c1dd5b05` with the case of a newest stage that ended |
| `resumeCut`, a work item nothing runs in | started | the same | survived; then red at `c1dd5b05` with the case of an archived work item |
| `repositories.ts`, the load's list of cut chains | every chain | `test/chain-handover.test.ts -t 'starts no chain stored stopped'`, at `c1dd5b05` | red |
| `runGate`, the working gate holds the shell's id | not held | `test/chain-gate.test.ts -t 'ends a running command where the daemon closes'`, at `c1dd5b05` | red |
| `resumeCut`, the stage's process id cleared | kept | the same | red |
| `resumeCut`, no second entry of a stage the ledger holds | entered again | `test/chain.test.ts -t 'starts a chain stored running again'`, at `c1dd5b05` | red |

### The runs of the phase's set

Each by the command the *Verified by* cell names, from `apps/desktop` (executed). `7b6049ce` changed `test/chain-gate.test.ts` alone after `c1dd5b05`, `06083473` changed two comments of `daemon.ts` alone after `7b6049ce`, found by the sample of the read of the range, and `4882a16a` the header comment of `test/chain-handover.test.ts` alone, found by the read of the range:

| Command | At | Result |
|---|---|---|
| `node scripts/test-in-electron.mjs test/chain-handover.test.ts` | `c1dd5b05` | 24 passed |
| `node scripts/test-in-electron.mjs test/repositories.test.ts test/ledger.test.ts test/inspection-sheet.test.ts` | `c1dd5b05` | 82 passed |
| `node scripts/test-in-electron.mjs test/chain.test.ts` | `c1dd5b05` | 200 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts`, after `pnpm run build` | `7b6049ce` | 11 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after `pnpm run build` | `7b6049ce` | 284 passed, 9 skipped, 20 files |

The phase changed cases of `test/chain-gate.test.ts`, which the cell names no command for, and ran it under its suite's command at `7b6049ce`: `node scripts/test-in-electron.mjs test/chain-gate.test.ts`, 20 passed. At `c1dd5b05` it failed two cases that compared a working gate's stage whole and met the new `pid`; `7b6049ce` names the `pid` in both. The built-app runs took the shared lock and ran under `caffeinate -s -i` with the lid open. The files outside the cell that read a path the phase changed and that it did not run are named in `gaps.md` for the broad gate.
