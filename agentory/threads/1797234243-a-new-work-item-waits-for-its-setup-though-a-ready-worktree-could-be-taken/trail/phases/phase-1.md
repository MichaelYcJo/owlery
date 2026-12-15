# Phase 1: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

## What this phase found

**The frame holds for this phase, with the departures and gaps below.** No correction row stood in `frame/plan.md` *Judgments of the run* at the spawn. `agentory/follow-up.md` does not stand in the tree, so no item waited on this work.

**Departure: the case on the real path is of the layer `pty`, in a file of its own.** Phase 1's *Verified by* cell asks for "a `process` case" under a real pseudo-terminal. `docs/testing.md` *The layers* has node-pty resolve to a guard whose `spawn` throws in the layers `logic`, `process` and `daemon`, so a pseudo-terminal needs the layer `pty`. *Scope* item 1 names one file, `apps/desktop/test/ready-setup-run.test.ts`. That file holds the run's arms in the layer `logic`, with a start that runs no process, and the two cases on the real path stand in `apps/desktop/test/ready-setup-run-pty.test.ts`. Judged against `docs/testing.md` *The layers*, the rule that a behaviour is tested at the lightest layer that can show it.

**Departure: "the built daemon's turn socket" is the daemon started in the case's process.** No code of phase 1 starts a ready setup in the daemon: the keeper that calls the run is phase 2's (*Scope* item 3). So the daemon the app bundles into `dist/` cannot reach a ready setup in this phase. The case starts a `Daemon` in its own process (`apps/desktop/test/daemon-run.ts#daemon`) and listens on its turn socket with the daemon's own giver, as `apps/desktop/src/daemon/main.ts` wires them. The ask at `build` comes through `turn-socket.ts#takeTurn`, the runner's own path. The run through the bundled daemon stands in `gaps.md` *Not verified* for phase 2's run on the real path.

**Gap filled: an ask at `ready` ends no turn held at `ready`.** H4 of `frame/design.md` says that any other ask, "at any place", has the asker of `ready` end its process. Read literally, two repositories' ready setups end each other in turn, and neither finishes. The keeper of turns (`machine-turns.ts#MachineTurns`) tells a turn at `ready` only of an ask at another place, and an ask at `ready` waits behind it. The reader is the proofer of round 1, and the orchestrator for a correction row of H4 and of the `add` operation of `## Rule changes` on *Code runs the order, the orchestrator judges*, whose text says "any other ask".

**Gap filled: how the setup's process is ended.** H4 says the daemon ends "the setup's process group". An interactive shell gives each job a process group of its own. A probe in the scratch folder showed it: under a pseudo-terminal, `/bin/zsh -l -i -c "true; <command>"` ran the command in group 16557, where the shell's group was 16550. So the run ends with `SIGKILL` the shell's group, then the group of each process the shell descends to, read from one `ps -axo pid=,ppid=,pgid=` (`ready-setup-run.ts#groupsOf`). The first case on the real path asserts that the job leads a group other than the shell's, and that the job's second process, which ignores the terminal's hangup, is gone. The reader is the proofer of round 1.

**Decisions the next phase needs.**

- `ready-setup-run.ts#runReadySetup` takes the setup (`repo`, `folder`, `command`, `ports`) and a giver, and asks again by itself after each turn it gives up. It tells `waiting` at each ask and `setting up` at each start, which H2's states read. It ends as `succeeded` or `failed` with `exitCode`, `failure`, `startedAt` and `endedAt`, the fields a work item's setup records (`shared/protocol-work-item.ts#WorktreeSetup`), or as `stopped` where its caller aborts its `stop`. Grounds: H2 and H3 of `frame/design.md`, which phases 2 and 3 read.
- The bound of 30 minutes holds for each start of the command, since a start after a turn given up runs the command from its beginning. Grounds: *Scope* item 1, "30 minutes after its start".
- The setup's command gets the ready worktree's ports and no pane's id and no runner of heavy commands (`OWLERY_RUN`). A setup that asked a turn through the runner would ask at another place than `ready` and end itself. Grounds: H4.
- `TurnAsk` gained `repo`, and the runs' file takes it where the folder is no work item's worktree (`daemon-machine.ts#MachineSubject.keepHeavyRun`). Grounds: H4, "the line of `heavy-runs.jsonl` holds the same".
- The Machine dialog's reason for an ask that waits at `ready` reads "set up ahead, after every other" (`renderer/view/machine.ts`), since the type of the reasons names every place. Phase 4 owns the dialog's place `ready` (*Scope* item 7) and may change the words.

**What was not edited.** No sentence of `docs/` was edited. The sentences this phase makes false, the list of four places and "A running command is never stopped for one that waits" in `docs/architecture.md` *Code runs the order, the orchestrator judges*, are the `from:` and the section of operations in `frame/design.md` `## Rule changes`, which the release's settle writes. The screenshot run was not taken, as `gaps.md` *Not done* says.

**Cases seen red against the code before the change**, each with `agentic red` in `apps/desktop`, the case of `machine-turns.test.ts` that gives `ready` its place, the one that tells a turn at `ready`, and the one of the count beside it, and the case of `view-machine.test.ts` that lists the heavy commands:

```
agentic red --from ba36669d1 --tests "node scripts/test-in-electron.mjs test/machine-turns.test.ts -t 'gives a ready worktree'" src/daemon/machine-turns.ts
agentic red: red (exit 1 with the paths as ba36669d1 holds them, exit 0 at HEAD a1e818d5d; 0 of 1 paths did not stand at ba36669d1, and 0 files of HEAD's were taken out; 7.9s)
```

```
agentic red --from ba36669d1 --tests "node scripts/test-in-electron.mjs test/machine-turns.test.ts -t 'tells a turn held at'" src/daemon/machine-turns.ts
agentic red: red (exit 1 with the paths as ba36669d1 holds them, exit 0 at HEAD a1e818d5d; 0 of 1 paths did not stand at ba36669d1, and 0 files of HEAD's were taken out; 2.5s)
```

```
agentic red --from ba36669d1 --tests "node scripts/test-in-electron.mjs test/machine-turns.test.ts -t 'counts a turn held at'" src/daemon/machine-turns.ts
agentic red: red (exit 1 with the paths as ba36669d1 holds them, exit 0 at HEAD a1e818d5d; 0 of 1 paths did not stand at ba36669d1, and 0 files of HEAD's were taken out; 2.1s)
```

```
agentic red --from ba36669d1 --tests "node scripts/test-in-electron.mjs test/view-machine.test.ts -t 'lists the heavy commands'" src/renderer/view/machine.ts
agentic red: red (exit 1 with the paths as ba36669d1 holds them, exit 0 at HEAD a1e818d5d; 0 of 1 paths did not stand at ba36669d1, and 0 files of HEAD's were taken out; 2.0s)
```

**Mutation claims.** The run's module `src/daemon/ready-setup-run.ts` is a unit the change adds, broken in 30 mutants: the place and the repository of its ask, the two checks before a start, the two listeners, the bound's timer and its clear, each arm of the end, `groupsOf`, the kill of each group, the memory, the environment, the shell's words, the ports, the two states told, the end of the turn of a start that failed, and the bound's value. Mutant 15, a kill of each group's leader in place of the group, survived, because the terminal's hangup ended the job's second process. The first case on the real path now has that process ignore the hangup. Mutant 16, the removal of a no-op reader of the terminal's output, survived, because node-pty reads the output itself, and the reader was removed from the module.

```
agentic mutate src/daemon/ready-setup-run.ts --replace ... (30 pairs) --tests "node scripts/test-in-electron.mjs test/ready-setup-run.test.ts test/ready-setup-run-pty.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-ready-setup-run
agentic mutate: 30 mutants, 28 red, 2 SURVIVED, 0 with no verdict (472.2s)
```

The kill of each group's leader again, and a kill of the shell's group alone, both against `ready-setup-run-pty.test.ts` after its job's second process ignored the hangup; the case "runs the command in the login shell with the block of ports at `ready`" failed under each:

```
agentic mutate src/daemon/ready-setup-run.ts --replace 'process.kill(-group, "SIGKILL");' 'process.kill(group, "SIGKILL");' --replace 'for (const group of groupsOf(listed, pid)) {' 'for (const group of [pid]) {' --tests "node scripts/test-in-electron.mjs test/ready-setup-run-pty.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-ready-setup-run-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (92.1s)
```

The keeper of turns, `src/daemon/machine-turns.ts`, in what the change adds to it: an ask at `ready` telling a turn at `ready`, the tell removed, each of the two counts beside a turn at `ready`, the place's order, and `wanted` given as a signal that never aborts:

```
agentic mutate src/daemon/machine-turns.ts --replace ... (6 pairs) --tests "node scripts/test-in-electron.mjs test/machine-turns.test.ts test/ready-setup-run.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-machine-turns
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (30.8s)
```

The seams the change touches. The turn socket's refusal of an ask at `ready`, held by the case of `heavy-run-command.test.ts` that opens "refuses an ask at `ready`", which passes against the code before the change and is shown red with its guard alone removed; and the call `turn-socket.ts#turnGiver` makes of its `kept` with the ask's repository, held by the case of `ready-setup-run.test.ts` that opens "asks its turn at `ready`":

```
agentic mutate src/daemon/turn-socket.ts --replace ' || place === "ready" ||' ' ||' --replace '...(ask.repo === undefined ? {} : { repo: ask.repo }), ' '' --tests "node scripts/test-in-electron.mjs test/heavy-run-command.test.ts test/ready-setup-run.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-turn-socket
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.5s)
```

The call `daemon-machine.ts#MachineSubject.keepHeavyRun` makes of the runs' file with the ask's repository, held by the case of `ready-setup-run-pty.test.ts` that opens "runs the command in the login shell", which failed on the line of each ready run naming no repository:

```
agentic mutate src/daemon/daemon-machine.ts --replace 'held?.repository.folder ?? repo ?? null' 'held?.repository.folder ?? null' --tests "node scripts/test-in-electron.mjs test/ready-setup-run-pty.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-daemon-machine
red: the cases failed against the mutation (exit 1) (19.5s)
```

`<scratch>` is the crafter's scratch folder of this phase. The listeners' removals after a run ends were not broken: they leave a turn or a stop with nothing to tell once the run has ended, and no case can tell them apart.

**The runs of the phase boundary**, in `apps/desktop`, over the files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed since `ba36669d1`, 273 files, of which 52 are built-app files:

- `pnpm run typecheck` exited 0 at `74c096893`.
- The 221 files of the layers before the built app, at `f225abdb2`: `node scripts/test-in-electron.mjs <the 221 files>` printed `Test Files  219 passed | 2 skipped (221)`. The two skipped files, `pane-memory.test.ts` and `pane-first-start.test.ts`, run only under a variable of their own. The tree-wide files `file-sizes.test.ts` and `citations.test.ts` are among the 221.
- The 52 built-app files, at `f225abdb2`, since the phase changes what the built app is built from: `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  45 passed | 7 skipped (52)`.
- The new cases of the layers `process` and `pty`, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/heavy-run-command.test.ts test/ready-setup-run-pty.test.ts` passed `heavy-run-command.test.ts` and failed the first case of `ready-setup-run-pty.test.ts`, which read the run's most memory after a run too short for the first reading to land. `74c096893` moved that assertion to the case of the bound, whose run lasts 3 s. Then `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/ready-setup-run-pty.test.ts` and the same command unslowed each printed `Tests  2 passed (2)`. The break of that reading, again, against `74c096893`:

```
agentic mutate src/daemon/ready-setup-run.ts --replace 'stopMemory: () => memory.stop(),' 'stopMemory: () => null,' --tests "node scripts/test-in-electron.mjs test/ready-setup-run-pty.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-ready-setup-run-3
red: the cases failed against the mutation (exit 1) (9.5s)
```

`74c096893` changed `ready-setup-run-pty.test.ts` alone, which no other test file reads, so the runs at `f225abdb2` stand for the rest of the tree. The repository declares no `Fast checks` key, so no such run was taken.
