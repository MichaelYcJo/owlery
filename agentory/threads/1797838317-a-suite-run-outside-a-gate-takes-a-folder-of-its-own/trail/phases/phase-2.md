# Phase 2: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

## What this phase found

**The frame holds at `7645cd3dc`, with #615's change of the gate's folder in the base.** The coordinates phase 2 builds on stand: `apps/desktop/src/daemon/gate-folder.ts#gateFolder` makes `owlery-gate-<pid>-<characters>` under `GATE_FOLDER_PARENT`, `apps/desktop/src/daemon/chain-command-own-ends.ts#run` ran its command in the session's environment, `apps/desktop/src/daemon/chain-command-here.ts#CommandContext.gateFolderParent` names the parent of a run's folder for the cases, and `apps/desktop/test/left-child.ts` leaves a child past a run. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Departure: the runner's folder takes #615's shape of the name.** H2 and H3 of `frame/design.md` give the runner's folder `owlery-heavy-` and the characters `mkdtemp` adds, and the two `to` lines of `## Rule changes` on `docs/architecture.md` and `docs/architecture.ko.md` say the same. The spawn asked for #615's shape, so `gate-folder.ts#heavyFolder` makes `owlery-heavy-<pid>-<characters>`, `<pid>` being the id of the process that made it, through the one maker `gate-folder.ts#madeFolder` that `gateFolder` now calls too. The two documents state the name in the words their sentence on the gate's folder uses, "the id of the process that made it, a hyphen and characters the system picks", and every other word of each `to` stands as the design gives it. H3's reading by the prefix alone holds. For the orchestrator, who writes the name into H2, H3 and the two `to` lines. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to* and the spawn's instruction.

**`gate-folders-left.ts#removeLeftFolders` does not reach the runner's folders.** Its `MADE_BY` matches `GATE_FOLDER_PREFIX` alone, so `makerOf` gives null for an `owlery-heavy-` name and the removal leaves the folder. A runner killed by `SIGKILL` leaves its folder (S13), which `frame/design.md` *What the daemon could do beyond the issue* item 2 and issue #1759 hold outside this work. Only the name's shape is ready for that removal.

**Gap filled: a signal while the command waits for its turn.** H2 names what the runner does with a signal while the command runs, and S10 names an end "because the runner was sent an interrupt, a `SIGTERM` or a `SIGHUP`" with no time. The runner makes its folder before it asks for its turn, so with no handler a signal during the wait would end it by the system's default action and leave the folder. The build keeps the three signals from the folder's making (`chain-command-own-ends.ts#keptSignals`): until the command's process is spawned, the first of them takes the handlers off, removes the folder and ends the runner by the same signal, as phase 1's launcher does before vitest starts (`apps/desktop/scripts/test-in-electron.mjs#main`). Once it is spawned, H2 holds as written. A run whose turn comes after such a signal runs nothing. The sentence "A folder stays only where the runner was killed" of the two `to` lines holds for it, so the documents gain no sentence of it. Who reads it: the proofer, and the orchestrator, who writes it into H2 and S10. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Choices the frame names nowhere, taken because no other party breaks on them** (`skills/implement/SKILL.md` *The frame is judged before it is built to*):

- The runner reads the process's signals through a new field of the command's context, `CommandContext.signalTarget`, the `SignalTarget` of `chain-command-signals.ts` that #615 added, which the entry `chain-main.ts` builds once and hands both `signalEnds` and the runner. A case drives a signal with a target of its own, as #615's cases do for `gate`. The parent of the runner's folder is the context's `gateFolderParent`, which `frame/plan.md` *Technical context* names, and whose comment now says a heavy command's folder is made there too and that only the making of a check's run's folder removes the folders earlier checks' runs left.
- The sentence where the folder was not made is `chain-command-own-ends.ts#heavyFolderNotMadeSays`, `<name> did not run and asked for no turn on the machine: the run's folder was not made: <the system's reason>.`, and a removal that fails writes `the folder of a heavy command's run, <folder>, was not removed: <the system's reason>`. The cases in `apps/desktop/test/heavy-run-command.test.ts` and `apps/desktop/test/gate-folder.test.ts` pin both (contract rule 14).
- The runner's cases stand in `apps/desktop/test/heavy-run-command.test.ts`, which the heavy commands paragraph's check line names (*Scope* item 5), and the case of a signal during the wait serves the turn socket itself with a `TurnServer`, as that file's cases of the socket's lines do, and starts no daemon.

**From the `left to the build` row on the order of the turn's end and the removal:** the runner ends its turn first and then removes its folder. The turn orders the machine for the commands that wait, and the removal is the runner's own work after its command, so a command that waits starts once the one before it ended. The row's ground holds: the daemon reads only that the turn ended.

**From the `left to the build` row on the further places that state what the runner hands its command.** The search was `git grep -n -i -e "TMPDIR" -e "temporary folder" -- apps/desktop/src apps/desktop/role-bundle docs scripts` filtered to lines naming the runner, a heavy command or `OWLERY_RUN`, and `git grep -n -e 'OWLERY_RUN\b' -e 'runner of heavy commands' -- apps/desktop/role-bundle docs apps/desktop/src`, run from the repository's top. It is a sample: it finds no sentence that states the fact in other words (contract rule 12).

- Changed: the docstring of `apps/desktop/src/daemon/chain-command-own-ends.ts#run` and the comment above its environment, which said the command runs in the session's environment; the opening comment of `apps/desktop/src/daemon/gate-folder.ts`, which named a check's command alone; the opening comment of `apps/desktop/src/daemon/chain-main.ts` on the process's handlers; and the opening comments of `apps/desktop/test/gate-folder.test.ts` and `apps/desktop/test/heavy-run-command.test.ts`.
- Found holding: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, which tells a session to run a heavy command through `OWLERY_RUN` and states nothing of its environment; the opening comment of `apps/desktop/src/daemon/chain-command.ts`, which says `run` exits with the command's exit code; and the comments of `apps/desktop/src/daemon/pane-chain.ts` and `apps/desktop/src/daemon/hooks.ts` on the runner's launcher, which state where it stands and who names it.

**The policy root.** Phase 2 wrote the two operations on `docs/architecture.md` and `docs/architecture.ko.md` of `frame/design.md` `## Rule changes`, each after the sentence its `from` names, with the departure above. Judged against the row `docs/` of `skills/implement/SKILL.md` *Document layout*.

**Mutation claims.** In the commands below, `<scratch>` stands for the crafter's scratch folder, `<root>` for the repository's top, and `<the installed Electron>` for the Electron binary the worktree's install holds. Each unit the phase adds was broken under the cases of its file, in `apps/desktop`, with `TMPDIR` set to a folder of the crafter's scratch. The 13 breaks of `apps/desktop/src/daemon/gate-folder.ts` cover `#heavyFolder` (its prefix, its parent, its `TMPDIR`, its removal and the removal's line), `#madeFolder` (the mode of `tmp`, the maker's id in the name, the real path and the folder taken back where `tmp` was not made), `#removal`, and the seam where `#gateFolder` now calls `#madeFolder` with `GATE_FOLDER_PREFIX` and the check's line of its removal, under the cases of `apps/desktop/test/gate-folder.test.ts`:

```
OWLERY_TEST_TURN=held TMPDIR=<scratch>/handed agentic mutate src/daemon/gate-folder.ts --replace <13 pairs> --tests "node scripts/test-in-electron.mjs test/gate-folder.test.ts --bail 1" --out <scratch>/mutants-gate-folder
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (14.8s)
```

The 16 breaks of `apps/desktop/src/daemon/chain-command-own-ends.ts` cover `#run` (the parent handed `heavyFolder`, the folder's `TMPDIR` in the command's environment, the removal, the handlers' release, the run that a signal during the wait ends, the exit code 1 and the turn asked where the folder was not made, and a folder made before a refusal), `#keptSignals` (the interrupt sent on, the `SIGTERM` and `SIGHUP` not sent on, the raise before the removal, no raise, the signal not kept as the run's end, no handler set), `#runLine`'s hand of the spawned process, and `#heavyFolderNotMadeSays`, under the cases of `apps/desktop/test/heavy-run-command.test.ts`. Each failed on the case of its arm, as each mutant's file in `<scratch>/mutants-runner` shows:

```
TMPDIR=<scratch>/handed agentic mutate src/daemon/chain-command-own-ends.ts --replace <16 pairs> --tests "node scripts/test-in-electron.mjs test/heavy-run-command.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-runner
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (455.2s)
```

The seam where the entry hands the runner the process's signals, `apps/desktop/src/daemon/chain-main.ts` passing `signalTarget` into the context, was broken under the run on the real path below, `<scratch>/test_tmp_signals.sh`, which builds the chain command from the worktree, sends a `SIGTERM` to the runner of a command that waits, and sends an interrupt to the runner alone. The mutant left both folders and ended at the interrupt:

```
agentic mutate src/daemon/chain-main.ts --replace "  signals: signalEnds(signalTarget, say),\n  signalTarget," "  signals: signalEnds(signalTarget, say)," --tests "sh <scratch>/test_tmp_signals.sh" --timeout 300 --out <scratch>/mutants-entry
red: the cases failed against the mutation (exit 1) (2.1s)
```

A break of the removal leaves its folders under `/tmp` and not under the case's place, since the case of S8 runs the runner with no parent named: the runs above left 11 such folders, whose makers were the vitest workers of those runs, and the crafter removed them by their paths.

**Done when 1, on the real path.** The chain command built with `node build.mjs <scratch>/built` in `apps/desktop` at `9a4f21c0e`, started as the runner's launcher file starts it, in a repository of the crafter's scratch whose `agentory/config.json` names `probe` under `Heavy commands` as a command that prints `$TMPDIR`, lists it and writes a file in it. `NODE_PATH` names `apps/desktop/node_modules`, where the app's build keeps the chain command's external modules beside it. It printed the sentence that no daemon answered and a `TMPDIR` of H2's form, exited 0, and the folder no longer stood after. In the lines below, `<id>` stands for the runner's process id and `<characters>` for the six characters the system picked, as each run printed them:

```
cd <scratch>/probe-repo && env -u TMPDIR NODE_PATH=<root>/apps/desktop/node_modules OWLERY_RUN_DIR=<scratch>/no-daemon ELECTRON_RUN_AS_NODE=1 <the installed Electron> <scratch>/built/chain.js run probe
No daemon of Owlery answered, so probe runs now without waiting its turn on the machine.
TMPDIR=/private/tmp/owlery-heavy-<id>-<characters>/tmp
(exit 0; ls -ld /private/tmp/owlery-heavy-<id>-<characters>: No such file or directory)
```

The same build's runner at a signal, by the probe at `9a4f21c0e`: a `SIGTERM` sent to the runner of a command that waits ended the command, the runner exited with 143 and its folder no longer stood; an interrupt sent to the runner alone left it waiting, and once the command exited with 7 the runner exited with 7 and its folder no longer stood:

```
sh <scratch>/test_tmp_signals.sh
SIGTERM: exit 143, TMPDIR /private/tmp/owlery-heavy-<id>-<characters>/tmp
SIGINT: the runner waits
SIGINT: exit 7, TMPDIR /private/tmp/owlery-heavy-<id>-<characters>/tmp
(exit 0)
```

**The suite's runs, in `apps/desktop`, at `9a4f21c0e`.** The set is the two test files the phase changed, `apps/desktop/test/gate-folder.test.ts` and `apps/desktop/test/heavy-run-command.test.ts`, with the files that read the changed modules most closely, `apps/desktop/test/heavy-run.test.ts`, which runs the runner against a daemon, the files of #615's gate folders and signals, the chain's gate files, and the files that read `docs/architecture.md`. `gaps.md` holds the rest of the listing for the broad run. The run's shell had the person's shared folder as `TMPDIR`, so each run's own folder stood under `/private/tmp` (H1).

```
pnpm --filter @owlery/desktop run typecheck
(exit 0)
node scripts/test-in-electron.mjs test/gate-folder.test.ts test/heavy-run-command.test.ts test/heavy-run.test.ts test/chain-command-gate-folders.test.ts test/chain-command-signals.test.ts test/gate-folders-left.test.ts test/chain-gate.test.ts test/daemon-gate.test.ts test/chain-command-stages.test.ts test/citations.test.ts test/file-sizes.test.ts test/tests-reading.test.ts test/usage-forecast.test.ts test/usage-hold.test.ts
 Test Files  14 passed (14)    (exit 0)
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 12 skipped (71)    (exit 0)
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
