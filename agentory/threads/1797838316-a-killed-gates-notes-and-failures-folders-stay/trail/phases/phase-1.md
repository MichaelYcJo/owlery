# Phase 1: 1797838316-a-killed-gates-notes-and-failures-folders-stay

## What this phase found

**The frame holds as HEAD holds it.** Each path of `frame/plan.md` *Technical context* and each place `frame/design.md` *Grounding* names as stating what the work changes stood at `2afb0d2db`, read. No `chosen` row and no handover of *Data & interfaces* had to be built otherwise.

**Grounding's open bound on a socket's path is answered by the width of a process id, read.** macOS gives a process id as a signed 32-bit `pid_t`, so H1's id holds at most ten digits. At ten digits the longest socket path #1628 measured under a run's `TMPDIR` comes to 73 bytes, which stands under the 103 bytes `nc` reaches. This answers the bound without the largest id macOS gives, which no command here read.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *The test files the new cases stand in.* The removal's cases stand in `apps/desktop/test/gate-folders-left.test.ts`, layer `process`, because a case of S4 keeps a process of its own running. The signal ends' cases stand in `apps/desktop/test/chain-command-signals.test.ts`, layer `logic`. The chain command's gate at a signal and its removal stand in `apps/desktop/test/chain-command-gate-folders.test.ts`, layer `process`. The daemon's start and its gate's removal stand in one case of `apps/desktop/test/daemon-gate.test.ts`, layer `daemon`. `apps/desktop/test/chain-command-stages.test.ts` takes no new case. `apps/desktop/test/file-sizes.test.ts` passed over the change.
- *Where the daemon's start calls H2, and who begins it at a making.* The daemon's root calls `gate-folders-left.ts#removeLeftFolders` in `Daemon.listen`, beside the start of the ready worktrees, and nothing waits for it. Each maker calls it itself right after `gateFolder` returns, and `gateFolder` does not begin it, so `gate-folder.ts` keeps to the folder of one run, as the row that rejects the removal in that module asks.
- *The words, and a second signal.* A removed folder logs `the folder of a check's run, <path>, was removed: the process <pid> that made it no longer runs` (`gate-folders-left.ts#leftRemovedSays`). A failure logs `was not removed: <why>` for a folder, and `were not read: <why>` for the place. At a signal the chain command says `chain-command-signals.ts#signalEndSays` and refuses the run with `The broad gate failed: the chain command got <signal>, which ended the command.`; the signal is raised once the stop and the removal have ended and waits for no refusal, so that refusal's line reaches the error output only where it comes first, as it did in run (b) below and in 6 of 16 drives of the inspection of `175203742` (`inspection.md`). The handlers come off at the first signal, so a second signal ends the command at once by the system's default action, and what that end leaves goes at a later removal, as S10 states.
- *The daemon's cases and their parent.* Only the new case of `daemon-gate.test.ts` names a parent of its own. Every other daemon a case starts keeps `/tmp`, where H2 removes only a folder whose maker no longer runs.

**Decisions settled while writing the code**, each judged against `frame/design.md` *Data & interfaces*.

- The removal first renames a folder it takes to `owlery-gate-<its own id>-removing-<the rest of the name>`, and then removes it. Of two removals at once only one rename lands, so each folder goes once and gives one line (S5). A removal ended between the rename and the removal leaves a folder named for a process that no longer runs, which a later removal takes (S7, S10). Where the removal fails, the folder gets its name back. The renamed name is H1's form, so a reader that matches the prefix still reads it as a run's folder.
- The removal reads every entry's maker before its first wait, so by the time it has removed one folder it has read whether each other folder's maker runs. The case of the daemon's start rests on this order, and its comment says so.
- A leftover folder another user made in `/tmp` cannot be renamed there, so each removal logs its failure, as S7 states. The build keeps to H2 and does not leave such a folder unlogged.
- The chain command's context carries `signals` (`chain-command-here.ts#CommandContext`). `gate` holds the stop of the command's group and the folder's removal while the command runs, and reads the hold's signal once its `finally` has run. A signal at any moment of the hold therefore refuses the run and commits nothing, a command that takes the signal and exits with 0 among them (S8).
- The entry raises the signal only once what the error output holds has been written (`chain-main.ts`), because a write to a pipe ends after its call on macOS and the signal's line would otherwise be lost.

**The rule changes stand in the policy root.** The four operations of `frame/design.md` *Rule changes* stand in `docs/architecture.md` and `docs/architecture.ko.md` as each `to` gives them. The `check:` line of that paragraph in both editions now also names `gate-folder.test.ts`, `gate-folders-left.test.ts`, `chain-command-signals.test.ts` and `chain-command-gate-folders.test.ts`.

**Each new case was seen red against a break of the unit it holds**, by `agentic mutate`. Each command below ran from `<root>`, and writes as `\n` each line break its `--replace` texts held. The removal's units:

```
agentic mutate apps/desktop/src/daemon/gate-folders-left.ts --replace '([1-9][0-9]*)-.' '([0-9]+)-.' --replace '([1-9][0-9]*)-.`' '([1-9][0-9]*)-`' --replace '    process.kill(pid, 0);\n    return false;' '    process.kill(pid, 0);\n    return true;' --replace '=== "ESRCH"' '!== "ENOENT"' --replace '        if (!(await lstat(folder)).isDirectory()) return;\n' '' --replace '        if ((error as NodeJS.ErrnoException).code !== "ENOENT") failed(error);' '        failed(error);' --replace 'const taken = join(parent, `${GATE_FOLDER_PREFIX}${String(process.pid)}-removing-${name.slice(GATE_FOLDER_PREFIX.length)}`);' 'const taken = folder;' --replace '        await rename(taken, folder).catch(() => undefined);\n' '' --replace '        failed(error);\n        await rename' '        await rename' --replace '      log(leftRemovedSays(folder, maker));' '' --replace '    log(`the folders earlier' '    void(`the folders earlier' --tests "pnpm --filter @owlery/desktop run test test/gate-folders-left.test.ts --bail=1" --out <scratch>/mutants-gate-folders-left
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

The signal ends' units:

```
agentic mutate apps/desktop/src/daemon/chain-command-signals.ts --replace '    caught = signal;\n    off();' '    caught = signal;' --replace '.then(() => target.raise(signal));' '.then(() => undefined);' --replace 'Promise.allSettled(held.map((hold) => hold.end()))' 'Promise.allSettled([])' --replace '    for (const hold of held) hold.signal = signal;\n' '' --replace '          if (holds.size === 0) off();' '          off();' --replace 'if (caught === null && listeners.size === 0) {' 'if (listeners.size === 0) {' --replace '    say(signalEndSays(signal));' '' --replace '          holds.delete(hold);' '' --tests "pnpm --filter @owlery/desktop run test test/chain-command-signals.test.ts --bail=1" --out <scratch>/mutants-signals
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (43.8s)
```

The name of a run's folder, H1. The block gives the verdict, the first line the command printed, since its last line is pnpm's `Exit status 1`:

```
agentic mutate apps/desktop/src/daemon/gate-folder.ts --replace '`${GATE_FOLDER_PREFIX}${String(process.pid)}-`' 'GATE_FOLDER_PREFIX' --tests "pnpm --filter @owlery/desktop run test test/gate-folder.test.ts --bail=1" --out <scratch>/mutants-gate-folder
red: the cases failed against the mutation (exit 1) (5.4s)
```

**Each seam the change touches was broken**, by `agentic mutate`, and a case failed on each break. The chain command's gate, `chain-command-stages.ts#gateRun`: its call of `removeLeftFolders`, its refusal at the hold's signal, its release of the hold, and the folder's removal and the stop of the command's group in what the hold ends. The cases of `chain-command-gate-folders.test.ts` failed on each:

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace '    void removeLeftFolders(context.gateFolderParent, context.say);\n' '' --replace '  if (signal !== null) throw new Refusal(' '  if (signal !== null && false) throw new Refusal(' --replace '    held?.release();\n' '' --replace '      await made.remove();\n    });' '    });' --replace '      await started.stop();\n      await made.remove();' '      await made.remove();' --tests "pnpm --filter @owlery/desktop run test test/chain-command-gate-folders.test.ts --bail=1" --timeout 200 --out <scratch>/mutants-stages
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (111.8s)
```

The gate's own `finally` removes the folder too, so a case that reads the place for runs' folders only after the refusal does not tell a break of the removal in what the hold ends, read. Before the run above, the case of `chain-command-gate-folders.test.ts` that opens "ends the gate's command and removes the run's folder" was made to read the place at the moment the signal is raised, which is the order the real process ends in, and mutant 4 of the run above is that break.

The daemon's start, `daemon.ts#Daemon.listen`, and the daemon chain's gate, `daemon-gate.ts#GateSubject.gateRun`, each with its call of `removeLeftFolders` taken out. The case of `daemon-gate.test.ts` that opens "removes at its start" failed on each. Each block gives the verdict, the first line printed:

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace '    void removeLeftFolders(this.options.gateFolderParent);\n' '' --tests "pnpm --filter @owlery/desktop run test test/daemon-gate.test.ts --bail=1 -t 'removes at its start'" --timeout 1500 --out <scratch>/mutants-daemon-2
red: the cases failed against the mutation (exit 1) (40.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace '      void removeLeftFolders(this.options.gateFolderParent);\n' '' --tests "pnpm --filter @owlery/desktop run test test/daemon-gate.test.ts --bail=1 -t 'removes at its start'" --out <scratch>/mutants-daemon-gate
red: the cases failed against the mutation (exit 1) (63.0s)
```

The first run of the break of `daemon.ts`, with the bound of 300 s, timed out in its baseline while it waited for the machine's slots behind another worktree's run, and measured nothing. The run above is the second.

**The suite's runs**, at `2e0c512f5` for the first and at `2c25846ee` for the others. `<root>` is the repository's top.

```
pnpm --filter @owlery/desktop run test test/gate-folder.test.ts test/gate-folders-left.test.ts test/chain-command-signals.test.ts test/chain-command-gate-folders.test.ts test/daemon-gate.test.ts test/chain-command-stages.test.ts test/chain-gate.test.ts
      Tests  85 passed (85)
```

```
pnpm --filter @owlery/desktop run test test/chain-command-gate-folders.test.ts
      Tests  3 passed (3)
```

The files whose cases of the layers `process` and `daemon` the phase added or changed ran slowed, as `docs/testing.md` *The runs of a work item* asks:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gate-folders-left.test.ts test/chain-command-gate-folders.test.ts test/daemon-gate.test.ts test/chain-command-stages.test.ts test/chain-gate.test.ts
      Tests  77 passed (77)
```

```
pnpm run typecheck
> tsc --noEmit
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

`apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`, which read the changed paths and are the broad run's, ran once over the change as a probe of the comments' citations and the files' sizes:

```
pnpm --filter @owlery/desktop run test test/file-sizes.test.ts test/citations.test.ts
      Tests  24 passed (24)
```

**The runs on the real path**, with the build of `node build.mjs <scratch>/build` in `apps/desktop`, at `2c25846ee`. `<electron>` is the Electron binary the workspace installs, run with `ELECTRON_RUN_AS_NODE=1` and with `NODE_PATH` naming `<root>/apps/desktop/node_modules`, which a build folder of its own does not hold.

(a), for S1, S4 and S11. In `/tmp` stood `owlery-gate-31383-realA1`, named for a process that had ended, with a file in its `tmp`, and `owlery-gate-31386-realA2`, named for a `sleep` that ran. After the built daemon's start the first no longer stood and the second stood with its file. The daemon's log:

```
OWLERY_RUN_DIR=<scratch>/run-a <electron> <scratch>/build/daemon.js
the folder of a check's run, /tmp/owlery-gate-31383-realA1, was removed: the process 31383 that made it no longer runs
```

The daemon was then ended by `kill -TERM` of its id, its log's last line read `owlery daemon 38266 stopped at 2026-12-21T08:12:53.798Z: signal SIGTERM, panes alive 0, agents working 0`, and the second folder and its `sleep` were removed.

(b), for S2, S8 and S11. A scratch repository's broad gate was `sleep 300 & echo $! > <scratch>/rb/child; echo $$ > <scratch>/rb/shell; wait`. Its work item was declared and its round 1 recorded with the built chain command, and `owlery-gate-75434-realB1`, named for a process that had ended, stood in `/tmp` with a file in its `tmp`. A probe ran the built chain command's `gate` and wrote how it ended. Once the gate's command ran, the leftover no longer stood and `/tmp/owlery-gate-75447-OzTVsM` stood for the chain command, whose id was 75447. After `kill -TERM 75447` the chain command's exit read `{"code":null,"signal":"SIGTERM"}`. The gate's shell and its `sleep` no longer ran, no `/tmp/owlery-gate-75447-*` stood, and the branch held no commit after round 1's record. The chain command's error output:

```
node <scratch>/test_tmp_wrap.mjs <electron> <scratch>/build/chain.js <scratch>/rb/repo <scratch>/rb
No daemon of Owlery answered, so Broad gate runs now without waiting its turn on the machine.
the folder of a check's run, /tmp/owlery-gate-75434-realB1, was removed: the process 75434 that made it no longer runs
The chain command got SIGTERM while a check's command ran: it ends that command's processes and removes the run's folder, and then ends by SIGTERM.
The broad gate failed: the chain command got SIGTERM, which ended the command.
```

**The readers of the change are the broad run's.** `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 243 test files at `2e0c512f5`, the built-app files among them, and `gaps.md` *Not verified* holds their run.

The repository declares no `Fast checks` key in `agentory/config.json`, so no run over the tree was owed at this hand-back.
