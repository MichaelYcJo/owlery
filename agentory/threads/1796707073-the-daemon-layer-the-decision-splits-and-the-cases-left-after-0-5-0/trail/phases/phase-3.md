# Phase 3: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase was built on `6c7fe73c` in the commit `55e1bb83`. The closing read of the range found one comment of `chain-handover-pane.test.ts` that pointed to "the case above", a case that had moved to `chain-handover.test.ts`; the commit after the record states the comment's grounds in place, and changes no code. That commit's message says twenty-one files open with `// layer: daemon`; the count is 20, read by `head -1` over the class and `chain-pane.test.ts`. The message stands as committed, because a commit is never amended.

**The frame holds, and the phase was built to it.** *Scope* items 3, 4, 6 and 7 and H3 and H4 of `frame/design.md` were read against the tree at `6c7fe73c`, and H2 against phase 2's build in `c8d58c68`. Work item (2)'s phase records at `9e445a2d`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md` and `phase-2.md`, sorted every case of the chain's files. `git diff --stat 9e445a2d 6c7fe73c -- apps/desktop/test` changes none of the chain's files, so each of their rows below takes that sort. For what a body starts of a pane, this phase took the guard's run below, and it read at their bodies the cases that run failed and every case of the ten files that open neither `chain-` nor `daemon`. It did not read again at their bodies the chain's cases that passed the run.

**The class is 25 files, found by G4's command at `6c7fe73c`.** The command lists the files whose first line reads `// layer: pty`; the class is those that open `chain-` and those that open neither `chain-` nor `daemon`. They hold 235 cases. Two cases are `it.each` tables, each one row of H3 below: the table of `chain-workflow.test.ts` runs 2 rows and the table `STOPPED` of `chain-route-change.test.ts` runs 3, so a run of those files counts 1 and 2 tests more than H3 has rows.

**How the class of pane starts was found (executed).** Every file of the class but `pane-first-start.test.ts` and `pane-memory.test.ts`, which skip unless their own scripts run them, took `// layer: daemon` and ran once together under the guard of `daemon`: `node scripts/test-in-electron.mjs --reporter=default --reporter=json <23 files>` in `apps/desktop`. 15 files passed whole. These cases failed, and each body was read:
- `pty.test.ts`, 7 of 8 cases, and `turn-bounds-path.test.ts`, 9 of 9: each reads a pty or a pane's turn. Both files keep `// layer: pty` whole. The eighth case of `pty.test.ts` starts node-pty's module itself, which the guard does not stand in for, and it reads the pty descriptors, so it stays too.
- `chain-handover-pane.test.ts`, 6 of 8: each reads a pane's session working or the setup command's run in its pane. Its two other cases hold the wait with a headless session alone.
- `chain-handover.test.ts`, 1: the hand-over's machine case, which reads the place a Claude Code pane holds under the cap on agents.
- `chain-start.test.ts`, 1, `chain-start-stopped.test.ts`, 2, and `chain-pull-request.test.ts`, 1: each reads a pane's place under the cap, its session working, or its turn interrupted.
- `chain-route-change.test.ts`, 1: its creation of another work item named the kind `shell` only to hold the queue. It reads no pane.

**Which `pty` files take `// layer: daemon` whole, which part, and which stay.** This was left to the build in `frame/plan.md` *Alternatives considered*, and the orchestrator and the proofer read it here.
- Whole, with no case moved: `chain-build`, `chain-frame`, `chain-gate`, `chain-handover-cut`, `chain-handover-models`, `chain-inspection`, `chain-judgments`, `chain-judgments-route`, `chain-workflow`, `comment-stages`, `heavy-run`, `pr-check`, `pr-check-body`, `pull-request-send` and `shot-links-stage`, each `.test.ts`.
- `chain-route-change.test.ts` takes `daemon` whole, once its creation names no kind (H2). The kind was the queue's only use of a pane.
- Parted. `chain-start.test.ts`, `chain-start-stopped.test.ts` and `chain-pull-request.test.ts` keep their paths in `daemon`; their four pane cases form the new `pty` file `chain-pane.test.ts`, one subject: a pane of a work item that works, against its chain. `chain-handover.test.ts` keeps its path in `daemon`, takes the two headless cases of `chain-handover-pane.test.ts`, and gives it the machine case. `chain-handover-pane.test.ts` keeps `pty`, with six cases of a pane or a setup command that holds the next stage and the machine case.
- Kept in `pty` whole: `pty.test.ts`, `turn-bounds-path.test.ts`, `pane-first-start.test.ts` and `pane-memory.test.ts`.

**The names of the files the parted cases moved to.** This was left to the build too. `chain-pane.test.ts` is new. The pane cases of four files share one subject and one layer, and a file per source would have held one or two cases each. The helpers of the delegated work item, `delegated`, `viewAt` and `onOwlChain`, stood in `chain-pull-request.test.ts`, and `onOwlChain` also in `chain-route-change.test.ts`. They now stand once, in the new helper module `apps/desktop/test/chain-delegated.ts`, which the three files import. A move into `chain-run.ts` was tried first and taken back: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` names 50 test files, and the same command names five for the new module: the three files that import it, `citations.test.ts` and `file-sizes.test.ts`.

**Departures from the frame.**
- *A `check:` line's rule now stands on cases of two parts.* *Scope* item 3 asks that the line be named here and that the frame be folded with an operation of `## Rule changes`. The fold is the orchestrator's (`gaps.md`).
  - `docs/architecture.md` line 619, and the same line of `docs/architecture.ko.md`, under *A headless session over the cap on agents waits in a queue, and what a person opens by hand never waits*: it names `chain-start.test.ts`, and the case "waits as a chain's first stage again" now stands in `chain-pane.test.ts`.
  - `docs/architecture.md` line 439, and the same line of `docs/architecture.ko.md`, under *A route the person changes in the work item's view is committed before the next step owed is read, and never while a stage runs*: it names `chain-route-change.test.ts` and `chain-pull-request.test.ts`, and the case "commits nothing of a change stored before its pull request merged", where a pane's session holds the change, now stands in `chain-pane.test.ts`. `docs/iadd.md` line 63, and the same line of `docs/iadd.ko.md`, name the same two files under the rule of a work item's route, and the same case.
  - The two cases moved from `chain-start-stopped.test.ts` stand under no rule whose `check:` line names that file. The lines that name it, 412, 430 and 436 of `docs/architecture.md`, were read at their rules' opening sentences: a chain's base, a branch that took another work item's commits, and a hand-over's batch.
  - The cases moved between `chain-handover.test.ts` and `chain-handover-pane.test.ts` stay under line 448, which names both files.
- *H4 gives the new file its own row.* H4 asks that a parted file give one row with the sum of its parts as `After`. `chain-pane.test.ts` took cases from three files, so no one file's row can hold it; the table gives it a row of its own with no time before, and the sums compare the same cases (*H4* below).
- *A case whose body needs only `process` stays in `pty`.* The first case of `pane-memory.test.ts` starts `claude -p` as a child process, which `process` would hold. The script `pane:memory` of `apps/desktop/package.json` names the file; the suite skips the file unless that script runs it, so no run of the suite pays for it. To part it would change `package.json`, whose readers are the whole suite. The case stays, and its row says so.

**#1008's clears in the files this phase rewrote (Scope item 6, read).** Each clear empties `messages` after `ready` or after an earlier chain run, and each case after it reads the chain by a predicate or the newest list of its kind. None reads the type of every message after the clear, which is the case #1008 names. So each is safe:
- `chain-judgments-route.test.ts:122`.
- `chain-gate.test.ts:88`, its helper `again`, and `:422`.
- `chain-inspection.test.ts:44`, `again`.
- `chain-judgments.test.ts:553`, `:572`, `:591`, `:687` and `:700`.
- `chain-pull-request.test.ts:50`, `again`.
- `chain-workflow.test.ts:474`, `again`, and `:667`.
- `chain-start.test.ts:467`: the clear stands right after `ready`, and the case reads the newest list's chain, which every later list carries while it runs.
- `shot-links-stage.test.ts:65`, `:82` and `:89`.
The line numbers are those at `6c7fe73c`.

**`comment-stages.test.ts` (Scope item 4, read).** Its four cases each wait only on chain states the case asserts, and none waits on an interval of the daemon's. Its comment "Starting a `Daemon` needs this layer." stays true under `daemon`. The file changed only its first line.

**A10.** The phase moved no case to a call and removed none, so no unit took a mutation run. The case of `chain-route-change.test.ts` kept every assertion; only its creation's message lost `kind`.

**H3 (read).** One table for each file of the class, headed by the path it had at `6c7fe73c`. A row of a case that moved names the file it stands in now. "Passed under the guard of `daemon`" is the runs' result at `55e1bb83` (executed).

### `apps/desktop/test/chain-build.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a fresh crafter session for | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| counts each call a build stage's | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| fails a phase whose build left | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| rests `unplanned` and runs no stage | running system | daemon | - | Work item (2)'s phase 1 moved this case's reads of the plan to calls in `chain-standing.test.ts` of `chain/standing.ts#standingOf` and `chain/step.ts#stepOwed`, and kept here the rest with no stage started, the daemon's effect; it starts no pane, and passed under the guard of `daemon`. |
| starts no crafter's session where the | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-frame.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| goes on from the orchestrator's judgment | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs a framer session in the | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing where the design ends | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no framer where the worktree | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| names in the frame stage's prompt | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.framesBeside` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the repository's command once the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where the command | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends the command at a client's | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs one broad gate at a | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs a broad gate that failed | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain as before where | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends the ask of a gate | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends the command at its time | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps what first stopped a command | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a start where the worktree's | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#whyNoChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no command where the key | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no command where the head | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps what the newest run printed | running system | daemon | - | It reads the gate record the daemon's two runs of the broad gate leave in the worktree, which only a chain run through the daemon writes; it starts no pane, and passed under the guard of `daemon`. |
| gives the command `OWLERY_GATE_NOTES`, a file | after a split | daemon | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps the last characters of a | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends a running command where the daemon | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends a running command where the work | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs `lint` and then the broad | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain with a sentence | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| ends the cut build stage's process | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| sends KILL to the cut stage's | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| signals nothing where ps names a | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| signals no process and writes no | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| leaves the cut chain of an | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no chain stored stopped by | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps the request of a hand-over | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops a cut chain whose start | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts a chain cut during a | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| asks no second judgment of convergence | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-handover-models.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| applies with no question a choice | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| takes the applied models out of | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-handover-pane.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps the chain running with its | running system | pty | - | It reads the working state of a pane's session, which the daemon keeps only while the pane runs, and its idle; the guard run failed it at the pane's start. |
| starts no stage of a hand-over | running system | pty | - | It reads the setup command's run in its pane and that pane's exit; the guard run failed it. |
| says the session's sentence, not the | running system | pty | - | It reads a pane's session working beside the setup pane's run, and each one's end. |
| says the session's sentence once a session | running system | pty | - | It reads the setup pane's run and a pane's session working, and each one's end. |
| ends the wait when the daemon | running system | pty | - | It reads the sentence of a pane's session that works, kept while the pane runs, at the daemon's close. |
| ends at the daemon's close a | running system | daemon | - | Moved to `chain-handover.test.ts`: a headless session alone holds the wait and it starts no pane; it passed under the guard of `daemon`. |
| starts the next stage at once | running system | daemon | - | Moved to `chain-handover.test.ts`: a headless session alone holds the wait and it starts no pane; it passed under the guard of `daemon`. |
| says the session's sentence once a headless | running system | pty | - | It reads the setup command's run in its pane and that pane's end; the guard run failed it at the setup's state. |

### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the frame, the build of | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs the judgment of a route | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| queues the first stage with its | running system | pty | - | Moved to `chain-handover-pane.test.ts`: it reads the place a Claude Code pane holds under the cap on agents, kept only while the pane runs, and its close. |
| names the framer and the crafter | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| rests the first work item after | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops both chains of a hand-over | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts a parked chain once where | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts the work item that rested | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops a chain the batch's answer | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits the orchestrator's choice easiest to | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| leaves each action a build's answer | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| marks an edit of an ignored `.env` file a | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| marks an edit of an ignored `.env` file by | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| marks once the edit of an | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain of the hand-over | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits a fold of the kind | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits a fold of no finding | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| asks no second fold for the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops the chain where the inspector | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes no verdict of an answer | running system | daemon | `apps/desktop/src/daemon/inspection-records.ts#inspectionText` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes no verdict where the daemon | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Its fact is the chain run's refusal of an inspection with no version, which a call of the chain run without a daemon would show once it is split; it starts no pane, and passed under the guard of `daemon`. |
| refuses an inspector's write by the | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| has the question of an undecided | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| leaves the step the orchestrator rules | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| rules on the first two undecided | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| fails the stage of an inspector | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads a chain an earlier build | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| sends the inspection its stages committed | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-judgments-route.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the judgment of the route | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs round 1 after the judgment | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs the review rounds after the | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| leaves the person's look as a | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| rests once the orchestrator judged a | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-judgments.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is not written where its target | running system | daemon | `apps/desktop/src/daemon/chain/answers.ts#roundRecordOf` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing where the answer closes | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes the round record back as | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where the crafter | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where a second | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| asks the orchestrator before the second | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| follows the orchestrator's no with its | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| fails the settlement whose answer the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| asks the orchestrator again before each | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| settles the round at the ceiling | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| has a crafter's two questions ruled | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| has a build's question ruled on | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| goes on after a ruling during | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| has a proofer's question ruled on | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| fails the stage whose asks block | running system | daemon | `apps/desktop/src/daemon/chain/answers.ts#asksOf` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops a parked chain that cannot | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| takes in a decision the person | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps each call a role's rule | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| is taken out of the record of | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stays in the record where it | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| is taken out of the record likewise | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| asks the judgment at a chain's | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no orchestrator session where the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| settles the round at the next | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pushes the head the stage checked, | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| follows the base round 1's record | after a split | daemon | `apps/desktop/src/daemon/chain/standing.ts#baseOf`, `#recordedBase`; `apps/desktop/src/daemon/daemon-chain-run.ts#chainBase` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| pushes the cleared branch to its | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes the back of the inspection | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| updates the open pull request of | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stores the checks its read of | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs no stage and calls no | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| opens no pull request and pushes | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| pushes nothing more and calls gh | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where the stage | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where gh fails | after a split | daemon | `apps/desktop/src/daemon/pull-request-send.ts#sendHead` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the stage, pushes nothing and | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| merges, with no client connected, the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| holds the merge the person delegated | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| makes no merge where git cannot | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| says on the pull request why | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| merges nothing from the person's change | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing of a change stored | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Moved to `chain-pane.test.ts`: it reads a pane's session working, which holds the change of the route, and its `Stop`. |
| starts no chain again where the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| makes no merge where a commit | after a split | daemon | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| sends no merge while the person's | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| sends no merge from a read | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| holds the merge the person chose | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| finds gh on the PATH of | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-route-change.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits nothing during the round the | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits nothing in a turn past | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits a change of the route | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits the change at once where the chain rests at | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts the chain again after the | running system | daemon | - | Its creation of another work item named the kind `shell` only to hold the queue, and now names none, so it opens no pane (H2); it passed under the guard of `daemon`. |
| commits the change at once where the chain stopped | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits the change at once where the chain rests before | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-start-stopped.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops its one chain where a round's | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops its one chain where a client | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where a round's session | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the chain where a round's answer | running system | daemon | - | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a work item it does | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a second start while the | running system | pty | - | Moved to `chain-pane.test.ts`: it reads a pane's session working, which the daemon keeps only while the pane runs. |
| starts the chain of a work | running system | pty | - | Moved to `chain-pane.test.ts`: it reads a pane's session working and its turn interrupted, read from that session's log. |
| refuses a work item with no branch | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a worktree that is not | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a worktree that holds a | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a worktree with no records | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a worktree whose records stand | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a work item with no base | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses where the adapter does not | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a work item whose record | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses a work item that holds | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| gives a work item whose chain stops | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| gives a work item whose chain was | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes before its round the batch of a work item of | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes before its round the batch of a work item that | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| writes before a phase's build the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-1.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-start.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs two rounds, one fix pass, | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops before a stage where the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.launchReads` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads the branch again once the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts the sessions that wait for | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-stage.ts` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| waits as a chain's first stage | after a split | pty | `apps/desktop/src/daemon/daemon-chain-stage.ts` | Moved to `chain-pane.test.ts`: it reads the place a Claude Code pane holds under the cap on agents, kept only while the pane runs. |
| goes on with no client connected: | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| ends each stage's process before the | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| lists a stage's session with its | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| commits no person's word by itself | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no stage where the worktree | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads round 1 against the commit the branch was cut at where the work | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#chainBase` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads round 1 against the commit the branch was cut at where the round | after a split | daemon | `apps/desktop/src/daemon/chain/step.ts#roundBase`; `apps/desktop/src/daemon/daemon-chain-run.ts#chainBase` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts only once a commit of | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| sends every client the lists that | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads where the worktree stands with | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts only once a rename of | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts no stage in a work | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts a chain stored running again | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| parks a running chain where the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps the newest stages of a | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/chain-workflow.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches each stage of the workflow | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops before a stage, with no | running system | daemon | - | Work item (2)'s phase 2 moved this case's other arms to calls in `workflow-choice.test.ts` of `workflow-choice.ts#workflowChoiceAt` and kept the arm of the Owl Chain and the role session's refusal, the launch's effect; it starts no pane, and passed under the guard of `daemon`. |
| starts while a registered repository's commits hold a workflow | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| follows a commit between two stages that changes the workflow's file | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| launches a stage whose agent is | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| refuses the work item whose workflow's | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.launchReads` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| reads the choice and the workflow's | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| gives the judgment of a route left to the orchestrator the stages' | after a split | daemon | `apps/desktop/src/daemon/stages-before-build.ts#routeStage` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs the frame, the build of | running system | daemon | - | Each row of the table runs one skeleton's route end to end through the daemon and reads the stages it started, the arm work item (2) kept; it starts no pane, and passed under the guard of `daemon`. |
| writes where nobody chose a route, | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| follows a commit between two stages that changes the workflow's skeleton | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts a chain the daemon's end | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| runs at once two work items | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| launches the inspection of a work | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| starts while a registered repository's commits hold an | running system | daemon | - | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the broad gate's step and | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops each step of a work | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the step `cleared` before the | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| stops the first step of a | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| keeps what an inspection was launched | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |
| gives the judgment of a route left to the orchestrator the inspection's | after a split | daemon | `apps/desktop/src/daemon/stages-before-build.ts#routeStage` | Work item (2)'s `trail/phases/phase-2.md` at `9e445a2d` sorts this body, which no commit changed since; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/comment-stages.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| hands one crafter every open comment | running system | daemon | - | It reads the crafter's prompt, the commit and the stages of a comment pass the daemon runs from the chain; it starts no pane, waits on no interval it does not assert (Scope item 4), and passed under the guard of `daemon`. |
| stops where the pass leaves a | running system | daemon | - | It reads the stopped chain's sentence and the next start's prompt across two runs of the daemon's chain; it starts no pane, waits on no interval it does not assert, and passed under the guard of `daemon`. |
| writes the batch's record back as | running system | daemon | - | It reads what the daemon writes and commits in the worktree around a pass whose record's commit does not land; it starts no pane, waits on no interval it does not assert, and passed under the guard of `daemon`. |
| rests on the hold of its | running system | daemon | - | It reads the rest of a chain held by another work item's open question, which the daemon's store of both work items decides; it starts no pane, waits on no interval it does not assert, and passed under the guard of `daemon`. |

### `apps/desktop/test/heavy-run.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a named command in its | running system | daemon | - | It reads the runner's turn between two commands the daemon's socket orders and the wait it says to each client; it starts no pane, and passed under the guard of `daemon`. |
| asks in the place the committed | running system | daemon | - | It reads the order of the turns the daemon gives commands of three worktrees by their committed records; it starts no pane, and passed under the guard of `daemon`. |
| keeps one line for the run | running system | daemon | - | It reads the line the daemon writes in its run folder for a command it ran, with the peak memory it read while the command held the turn; it starts no pane, and passed under the guard of `daemon`. |
| reads the load the daemon is | after a split | daemon | `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.readLoadWhileAsked` | Its fact is when the machine subject reads the load, which a call of the subject with a stand-in clock would show once it stands apart from the daemon; it starts no pane, and passed under the guard of `daemon`. |
| runs the command at once where | running system | daemon | - | It reads the daemon's end while a runner waits, which only a running daemon shows; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/pane-first-start.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the CLI on PATH against | running system | pty | - | It reads the screens a Claude Code process draws in a pane's pty, the theme screen and the question of trust; it runs only under `pnpm run pane:first-start`. |
| starts a real Claude Code pane | running system | pty | - | It reads the screens of a real Claude Code pane under an account folder and the settings files after it; it runs only under `pnpm run pane:first-start`. |

### `apps/desktop/test/pane-memory.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the CLI on PATH against | running system | pty | - | Its body starts `claude -p` as a child process and reads the files it writes, which `process` would hold, and it stays in this file as a departure this record names; it runs only under `pnpm run pane:memory`. |
| writes a memory file in the real memory folder with no question in a real Claude Code pane under the | running system | pty | - | It reads a real Claude Code pane's write in its memory folder and the hook events its pane sends; it runs only under `pnpm run pane:memory`. |
| writes a memory file in the real memory folder with no question in a real Claude Code pane under System | running system | pty | - | It reads a real Claude Code pane's write and its hook events under the login shell's folder; it runs only under `pnpm run pane:memory`. |

### `apps/desktop/test/pr-check-body.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| passes a ready pull request whose | running system | daemon | - | It runs the pull request check over the body the daemon's pull request stage wrote at the end of a chain the daemon ran; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/pr-check.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| passes the records a cleared chain of | running system | daemon | - | It runs the pull request check over the records a chain the daemon ran left; it starts no pane, and passed under the guard of `daemon`. |
| passes the records a cleared chain left | running system | daemon | - | It runs the pull request check over the records a chain the daemon ran past `Small change` left; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/pty.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a command's UTF-8 output, Korean | running system | pty | - | It reads the output of a process in a pty `TerminalSession` starts. |
| delivers what the person types to | running system | pty | - | It reads the input written to a pty and the output it echoes. |
| gives the process the size of | running system | pty | - | It reads the size a pty gives its process. |
| reports the exit code when the | running system | pty | - | It reads a pty's exit code. |
| reports the signal that ended the | running system | pty | - | It reads a pty's exit by a signal. |
| leaves no pseudo-terminal open in this process once | running system | pty | - | It reads the pty descriptors this process holds after its ptys ended. |
| leaves no pseudo-terminal open in this process after | running system | pty | - | It starts node-pty's module itself and reads the pty descriptors left after a spawn that failed. |
| starts a pane's process without a | running system | pty | - | It reads the environment a pane's process prints in its pty. |

### `apps/desktop/test/pull-request-send.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends one cleared head with the | running system | daemon | - | It compares what the daemon's chain and a person's press send to the stand-in for `gh`, two paths of a running daemon; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/shot-links-stage.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens the pull request with a | running system | daemon | - | It reads the bodies the daemon's pull request stage sends to the stand-in for `gh` across three runs of the chain; it starts no pane, and passed under the guard of `daemon`. |

### `apps/desktop/test/turn-bounds-path.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| bounds a Claude Code pane's turn | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| holds the prompt's relay until the | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| closes the daemon only once the | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| writes the end snapshot of the | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| fails the end snapshot of the | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| lets the prompt's relay go at | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| ends a turn at the session's | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| gives as the last turn of | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |
| says no turn was seen where | running system | pty | - | It reads a Claude Code pane's turn, which the relay bounds on the pane's input and its hook events, and the snapshots of that pane's worktree; the guard run failed it at the pane's start. |

**H4 (executed).** Each run was `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one file alone at a time, and each time is the file time the run's reporter printed.
- The runs before were at `6c7fe73c`, each file of the class once. Every one exited 0.
- The runs after were at `55e1bb83`, each changed or added test file once. Every one exited 0.
- The 1-minute load of `sysctl -n vm.loadavg` before each run, before and after: `chain-build.test.ts` 4.31 before, 6.80 after; `chain-frame.test.ts` 4.86 before, 7.46 after; `chain-gate.test.ts` 4.86 before, 7.46 after; `chain-handover-cut.test.ts` 6.20 before, 6.12 after; `chain-handover-models.test.ts` 4.68 before, 6.03 after; `chain-handover-pane.test.ts` 7.50 before, 5.79 after; `chain-handover.test.ts` 9.36 before, 5.89 after; `chain-inspection.test.ts` 8.93 before, 5.56 after; `chain-judgments-route.test.ts` 4.90 before, 5.21 after; `chain-judgments.test.ts` 77.23 before, 5.01 after; `chain-pane.test.ts` - before, 5.71 after; `chain-pull-request.test.ts` 9.99 before, 5.49 after; `chain-route-change.test.ts` 91.52 before, 7.40 after; `chain-start-stopped.test.ts` 72.78 before, 6.19 after; `chain-start.test.ts` 43.79 before, 6.41 after; `chain-workflow.test.ts` 24.35 before, 5.80 after; `comment-stages.test.ts` 16.79 before, 5.38 after; `heavy-run.test.ts` 15.92 before, 5.78 after; `pr-check-body.test.ts` 15.05 before, 5.40 after; `pr-check.test.ts` 14.25 before, 5.69 after; `pull-request-send.test.ts` 13.59 before, 5.63 after; `shot-links-stage.test.ts` 13.22 before, 5.50 after.

The loads were read for this table and gated no run. Other work items' agents ran on the machine, and the load before the runs before reached 91.52.

| File | Before, s | After, s | Ratio |
|---|---|---|---|
| `apps/desktop/test/chain-build.test.ts` | 3.9 | 3.7 | 0.93 |
| `apps/desktop/test/chain-frame.test.ts` | 2.8 | 2.4 | 0.84 |
| `apps/desktop/test/chain-gate.test.ts` | 42.2 | 33.5 | 0.79 |
| `apps/desktop/test/chain-handover-cut.test.ts` | 23.9 | 15.8 | 0.66 |
| `apps/desktop/test/chain-handover-models.test.ts` | 4.4 | 3.5 | 0.80 |
| `apps/desktop/test/chain-handover-pane.test.ts` | 15.5 | 10.4 | 0.67 |
| `apps/desktop/test/chain-handover.test.ts` | 46.4 | 33.3 | 0.72 |
| `apps/desktop/test/chain-inspection.test.ts` | 25.0 | 16.5 | 0.66 |
| `apps/desktop/test/chain-judgments-route.test.ts` | 12.1 | 8.6 | 0.72 |
| `apps/desktop/test/chain-judgments.test.ts` | 131.1 | 55.7 | 0.43 |
| `apps/desktop/test/chain-pane.test.ts` | - | 4.5 | - |
| `apps/desktop/test/chain-pull-request.test.ts` | 103.8 | 59.5 | 0.57 |
| `apps/desktop/test/chain-route-change.test.ts` | 21.3 | 13.0 | 0.61 |
| `apps/desktop/test/chain-start-stopped.test.ts` | 31.6 | 25.7 | 0.81 |
| `apps/desktop/test/chain-start.test.ts` | 43.9 | 36.8 | 0.84 |
| `apps/desktop/test/chain-workflow.test.ts` | 33.8 | 29.6 | 0.88 |
| `apps/desktop/test/comment-stages.test.ts` | 3.8 | 4.2 | 1.10 |
| `apps/desktop/test/heavy-run.test.ts` | 7.2 | 7.1 | 1.00 |
| `apps/desktop/test/pr-check-body.test.ts` | 2.8 | 2.1 | 0.75 |
| `apps/desktop/test/pr-check.test.ts` | 6.8 | 5.2 | 0.77 |
| `apps/desktop/test/pull-request-send.test.ts` | 3.5 | 2.4 | 0.68 |
| `apps/desktop/test/shot-links-stage.test.ts` | 4.9 | 3.2 | 0.65 |
| Sum | 570.4 | 376.8 | 0.66 |

`chain-pane.test.ts` is new and has no time before. Its four cases ran before inside `chain-start.test.ts`, `chain-start-stopped.test.ts` and `chain-pull-request.test.ts`, whose rows give one time each, so the table gives the parted files and the new file a row each in place of a row of the sum of each file's parts. The sums compare the same 213 cases, those of the 21 files the phase changed; the four files it left unchanged hold the other 22. `chain-handover.test.ts` and `chain-handover-pane.test.ts` traded cases, and their rows hold each file as it stands. One file stands above its time before, `comment-stages.test.ts`, by 0.4 s. Its only change is its first line. The phase took one run of each file on each side, so it has no spread of two runs of one tree to read that against (A11); `gaps.md` *Not verified* gives the reading to the orchestrator and the inspector. The ratios below 1 stand on loads that differ run by run, and the record claims no cause for them.

**Runs of the phase's set (executed).**
- `node apps/desktop/scripts/tests-reading.mjs` over the 23 changed paths names 24 test files: the 22 changed or added test files, `citations.test.ts` and `file-sizes.test.ts`. Each ran alone at `55e1bb83` and passed. `layers.test.ts` and `reach-guard.test.ts`, which read the layers, ran alone and passed too.
- On the real path, for #1011's *Done when* item on the `pty` layer: each of the 20 `daemon` files of the phase ran alone under the guard of `daemon`, at `55e1bb83`, and every case passed. That is A9's run for those files, by file.
- Each file whose cases the phase changed ran once slowed, with `OWLERY_TEST_SLOW=1`, at `55e1bb83`: each passed: `chain-handover.test.ts` 131.3 s, 19 tests; `chain-handover-pane.test.ts` 44.8 s, 7 tests; `chain-pane.test.ts` 12.7 s, 4 tests; `chain-start.test.ts` 156.8 s, 19 tests; `chain-start-stopped.test.ts` 83.8 s, 19 tests; `chain-pull-request.test.ts` 184.5 s, 23 tests; `chain-route-change.test.ts` 31.6 s, 9 tests. The phase read "a file whose cases it changed" as a file a case left or joined, or whose case's body changed; the 15 files whose first line alone changed were not run slowed.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `55e1bb83`.
- `pane-first-start.test.ts` and `pane-memory.test.ts` did not change and were not run. The suite skips both unless their own scripts run them.
