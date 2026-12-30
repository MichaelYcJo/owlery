# Phase 3: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### Departures and choices

- **The readings of a run's first seconds go on after one has found the process, which S7 of `frame/design.md`, *Scope* item 3 and the chosen row of `frame/plan.md` *Alternatives considered* on the repeats do not say.** All three stop the repeats at the first reading that finds the process. Built so, the phase does not deliver what its row of `frame/plan.md` *Phases* says, a short command kept with the memory it used. The first reading comes as the command starts and usually finds its shell alone. Three commands that each filled 300 MB for two seconds were kept with 0.7, 0.7 and 0.0 MB before the change, and with 0.7, 0.0 and 1.3 MB where the repeats stop at the first reading that finds it. With the readings going on, three more were kept with 363 MB each, against 1.3 MB before the change. Judged against that row and S6, which says "shown with its memory".
- **What it costs.** A run of any length starts six more readings at most, after pauses of 0.1, 0.2, 0.4, 0.8, 1.6 and 3.2 s, and then reads every five seconds as before. One reading of the machine's `ps` took 21 ms, so a whole run costs about 0.13 s of `ps` more. A command whose process is never found costs the same six, and S7's last sentence holds: no reading starts after the end of the run. The pause between readings was left to the build.
- **A gap of the frame: a memory under about 51 MB was drawn as "0 GB".** `apps/desktop/src/shared/machine.ts#memoryWords` gave gigabytes to one place, so the little a short command is found with read as a measured zero. It now gives whole MB under 1 GB, and "less than 1 MB" under half of one. A person reads the result in the Machine dialog, under "What ran". No other sentence that takes its figure from this function names a memory under 1 GB, on a Mac that has at least that much.
- **The diff now holds a path of `apps/desktop/src/shared/`, which `Check inputs` selects for `screenshots`.** The runs of heavy commands its scene writes hold 4.1, 6.2 and 7.9 GB, whose words did not change, and this work item commits no shot.
- **The callers of `watchMemory` gained the readings with no change of their own**: `chain-command-own-ends.ts#runLine`, `chain-command-stages.ts#gateRun`, `daemon-gate.ts` and `ready-setup-run.ts#startInTerminal`, all of `apps/desktop/src/daemon`. Each stops the readings once its command has ended. What they keep is read by the runs' file and the Machine dialog's row alone, and nothing decides by it.

### What stays

- A reading under way as the command ends counts for nothing, and a command that ends before any reading found it is kept with no memory. The dialog then says "not read".
- What a command held between two readings is not seen. For a run longer than about six seconds that is up to five seconds, as before.

### For the next phase

- `changelog.md` holds one part for each of the first two pull requests. Phase 4 changes tests alone and can add a part of its own or a sentence to the last one.

### Runs

`<scratch>` below is a folder outside the repository.

The figures above come from two probes, which started a shell in a pseudo-terminal and read it with the module before the phase and with the module of the phase at once, at a 1-minute load of 20 on ten cores. The first also counted 400 starts of 0.8 s: one was kept with no memory by the module before, and none by the module of the phase, whose readings then still stopped at the first that found the process. The readings of 12 s over a process that does not exist were nine, and none started in the 6 s after `stop`.

`node scripts/test-in-electron.mjs` in `apps/desktop`, at `baffa9146`, passed: 26 files, 406 cases, `machine-dialog.test.ts` and `release-dialog.test.ts` of the layer `app` among them. They are the files that import a changed module, start a heavy command or read its line, found by a search of `apps/desktop/test` for `heavy-runs`, `watchMemory`, `heavyRanRows`, `heavyRan`, `peakMemory`, `mostMemory`, `ready-setup-run`, `chain-command-own-ends`, `GB of memory` and `shared/machine`, with `tests-reading`, `citations`, `file-sizes`, `load-rule`, `layers`, `reader-rows` and `repository-gate`. The listing names several hundred files more for the two modules, which the broad gate runs. `ready-setup-run-pty`, `heavy-run-memory`, `heavy-run` and `view-machine` passed once more under `OWLERY_TEST_SLOW=1`, which slows the built app's page alone and none of the four.

What the window draws was read once in the built app, by the case of `machine-dialog.test.ts` that lists what ran, with three more lines in the runs' file of its daemon, which are not kept: "most memory 1 MB" for 1.3 MB, "most memory 363 MB", and "most memory not read" for a run with no memory.

The cases of the readings, seen red with the module as the commit before the phase holds it. The three that failed are the two of S6 and the one of S7 that names the times:

```
agentic red --from b6afd097b --timeout 300 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/heavy-run-memory.test.ts'" apps/desktop/src/daemon/heavy-runs.ts
agentic red: red (exit 1 with the paths as b6afd097b holds them, exit 0 at HEAD baffa9146; 0 of 1 paths did not stand at b6afd097b, and 0 files of HEAD's were taken out; 3.8s)
```

The units of `watchMemory`, broken in this order: the readings stopped at the first that found the process, a reading after `stop`, no end of the six, the pause not doubled, the reading that was due not dropped at `stop`, the readings of every five seconds not ended, a memory of 0 taken for a reading, a failed `ps` taken for a reading, and the first pause as long as the interval:

```
agentic mutate apps/desktop/src/daemon/heavy-runs.ts --timeout 300 --out <scratch>/mutants-runs2 --replace 'if (stopped || pause >= everyMs)' 'if (peak !== null || stopped || pause >= everyMs)' --replace 'stopped || pause' 'pause' --replace ' || pause >= everyMs' '' --replace 'readAgain(pause * 2)' 'readAgain(pause)' --replace '      clearTimeout(again);
' '' --replace '      clearInterval(every);
' '' --replace 'if (memory > 0) {' 'if (memory >= 0) {' --replace 'error === null ? treeMemory(listed, pid) : 0' 'treeMemory(listed, pid)' --replace 'const AGAIN_MS = 100;' 'const AGAIN_MS = 5_000;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/heavy-run-memory.test.ts --bail 1'"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (20.3s)
```

The case of the words, seen red with the module as the commit before the phase holds it, and then with the words under 1 MB, the megabytes and the rounding broken:

```
agentic red --from b6afd097b --timeout 300 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-machine.test.ts'" apps/desktop/src/shared/machine.ts
agentic red: red (exit 1 with the paths as b6afd097b holds them, exit 0 at HEAD 965444270; 0 of 1 paths did not stand at b6afd097b, and 0 files of HEAD's were taken out; 6.7s)
```

```
agentic mutate apps/desktop/src/shared/machine.ts --timeout 300 --out <scratch>/mutants-machine2 --replace '  if (megabytes < 1) return "less than 1 MB";
' '' --replace 'megabytes < GIB / MIB' 'false' --replace 'const megabytes = Math.round(bytes / MIB)' 'const megabytes = Math.floor(bytes / MIB)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-machine.test.ts --bail 1'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (9.7s)
```

Cases that drive another program: none in `apps/desktop/test/heavy-run-memory.test.ts`: `watchMemory` over a stand-in for `ps`, whose answers and clock are the case's own; `apps/desktop/test/view-machine.test.ts`: a function of values; `apps/desktop/test/ready-setup-run-pty.test.ts`: a comment alone changed.
