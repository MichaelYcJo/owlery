# Phase 1: 1797838314-a-gate-record-names-the-processes-its-run-left

## What this phase found

**The frame holds at the build's start.** Each path of `frame/plan.md` *Technical context* stood at `1431153d9` as the frame states it, and so did the line counts of **The bound on a file's size**. One part of the frame did not hold: the operations on `docs/architecture.md` and `docs/architecture.ko.md` in `frame/design.md` `## Rule changes` carry no `check:` line, and `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* asks the `to` of a changed rule to end with one. The build added `apps/desktop/test/gate-leftovers.test.ts` and `apps/desktop/test/chain-gate-leftovers.test.ts` to the `check:` line that already ends the paragraph in both editions. The proofer reads that line.

**The functions of `apps/desktop/src/daemon/gate-leftovers.ts`, which phase 2 calls** (the `left to the build` row *The functions `gate-leftovers.ts` gives and their arguments*; its reader is phase 2's builder):

- `runLeftovers(run: { group: number | undefined; folder: string }, read?: () => Promise<ProcessesRead>): Promise<Leftovers>`. It reads the machine's processes once and gives the run's leftovers, or why they were not read. `group` is the id of the command's shell, which leads its group. Pass `undefined` where the command did not start, and nothing is read then. `folder` is the run's folder as `GateFolder.folder` gives it, by its real path. `read` defaults to `readProcesses`, and a case passes a stand-in for it. The daemon's chain calls it as `runLeftovers({ group: end.error === null ? started.pid : undefined, folder: folder.folder })`, after `started.ended` settles and after the check of the daemon's close, before the `finally` that removes the folder.
- `leftParagraph(leftovers: Leftovers, run: "below" | "earlier"): string | null` gives the paragraph of H2: `"below"` for the run whose block follows, and `"earlier"` for the first run of a gate run again for the load. It gives null where the run read its processes and left none.
- `withLeftClause(failure: string, leftovers: Leftovers): string` gives the failure followed by the clause of H3, or the failure alone where nothing was left.
- `Leftovers` is `{ left: readonly Leftover[] } | { unread: string }`, where `Leftover` holds `pid`, `command`, `age` and `cpu`. `leftoversOf(processes, { group, folder })`, `processesOf(text)`, `processesRead(error, stdout)`, `readProcesses()`, `leftItems(left)`, `PROCESSES_ARGS`, `LEFTOVERS_NAMED` and `COMMAND_CHARS` are the parts these three stand on.
- `apps/desktop/src/daemon/stage-records.ts#recordGate` takes two optional strings beside `earlier`: `earlierLeft`, written directly below the earlier run's sentence, and `left`, written below the notes and directly above the run block. Each is null or absent where nothing is written. `apps/desktop/src/daemon/inspection-records.ts#gateText` takes `left` as its sixth argument. So the text above a block reads in this order: the rejected note, the earlier run's sentence, its leftovers' paragraph, the notes, this run's leftovers' paragraph, and then the block.

**Decisions the build took, each against H1 to H3 of `frame/design.md` *Data & interfaces*.**

- *The argument's end* in H1 is read as a space or the line's end. `ps` joins the arguments with spaces and prints no boundary of its own. Nothing is required before the folder's path, so `--dir=/tmp/owlery-gate-…` is matched. A run's folder is matched by the path `GateFolder.folder` holds, with no count of the characters after `owlery-gate-`. That holds whichever of this work and #615 merges first.
- `ps` on this machine prints a line break in an argument as `\012` and a tab as `\011`, so a leftover's line never breaks the reading into two lines. This was executed with a probe of `ps -ww -o command=` over a `/bin/sh` that held such arguments. The replacement of each control character with a space (H2) still stands for any character `ps` passes through.
- The `<why>` of a reading that failed is `` `/bin/ps` did not start: <message> ``, `` `/bin/ps` exited with code <n> ``, `` the signal <name> ended `/bin/ps` ``, `` `/bin/ps` printed more than Owlery reads `` or `` `/bin/ps` printed no line that reads as a process ``. H2 leaves these words open, and no program reads them. The reading is bounded at 10 s and 64 MiB.
- A run whose command exited with 0 but whose record was refused, which fails its stage, gets the clause of H3 too. H3 names "a run that failed", and the stage of such a run fails. Its paragraph was never committed, so the clause is the one place the leftovers are named.
- The cases of the daemon's chain beyond S1 stand in a new file, `apps/desktop/test/chain-gate-leftovers.test.ts`. `apps/desktop/test/chain-gate.test.ts` stood at 775 lines of the guide's 800, and S1 extends that file's existing case of the left child, which already runs `apps/desktop/test/left-child.ts` (`docs/architecture.md` *Overall layout*, `skills/implement/SKILL.md` *A new test starts from its group*). The `left to the build` row on the pane's test file is phase 2's.
- Those cases leave a `/usr/bin/perl` process and not a `/bin/sh` loop. A loop's own `sleep` children stand in the command's group, and H1 names them, so a case would name a random count. The command waits until the process marks that it runs, so `ps` never reads the forked shell before its `exec`.

**Comments re-worded** (the `left to the build` row on further comments; its reader is the proofer): the docstring of `daemon-gate.ts#GateSubject.runGate` (its account of the notes "directly above" the block, the run again for the load, and the read before the folder's removal), the docstring of `GateSubject.gateRun`, the docstring of `stage-records.ts#recordGate`, and the docstrings of `inspection-records.ts#gateText` and `inspection-records.ts#holdsNotes`.

**The cases of the new units, shown red by `agentic mutate`.** The first batch over `apps/desktop/src/daemon/gate-leftovers.ts` ran 30 mutants through a driver, `<scratch>/mutate1.py`. The driver called `agentic mutate src/daemon/gate-leftovers.ts`, with one `--replace` pair for each mutant, `--tests "node scripts/test-in-electron.mjs test/gate-leftovers.test.ts --bail=1"` and `--out`, in `apps/desktop`. `<scratch>` stands for the crafter's scratch folder. The block below gives the driver's command and the summary `agentic mutate` printed, after which the driver printed its own line `exit 1`. Two mutants survived: the trim of a command line, and the search for the folder's path after its first place on the line. Commit `8f15a5a4a` added a case for each to `apps/desktop/test/gate-leftovers.test.ts`.

```
python3 <scratch>/mutate1.py <scratch>
agentic mutate: 30 mutants, 28 red, 2 SURVIVED, 0 with no verdict (31.2s)
```

The two survivors, run again after that commit, both went red.

```
agentic mutate src/daemon/gate-leftovers.ts --replace 'command: command.trim() }' 'command }' --replace 'command.indexOf(path, at + 1)' '-1' --tests "node scripts/test-in-electron.mjs test/gate-leftovers.test.ts --bail=1" --out <scratch>/mutants-gate-leftovers-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

The paragraph's place in `inspection-records.ts#gateText` was broken, and the case of `apps/desktop/test/inspection-records.test.ts` opening "places the paragraph of the processes the run left" went red.

```
agentic mutate src/daemon/inspection-records.ts --replace '${left === null ? "" : above(left)}' '' --tests "node scripts/test-in-electron.mjs test/inspection-records.test.ts --bail=1" --out <scratch>/mutants-inspection-records
red: the cases failed against the mutation (exit 1) (2.8s)
```

A call of one mutant prints its verdict first and the cases' output after it, so the line above is the verdict, and the call's last line is the launcher's line naming where it kept the run's failures.

The two places of `stage-records.ts#recordGate` were broken, and the case of `apps/desktop/test/stage-records.test.ts` opening "writes the paragraph of the processes the earlier run left" went red on each.

```
agentic mutate src/daemon/stage-records.ts --replace 'run.earlierLeft ?? null]' 'null]' --replace 'run.notes ?? null, run.left ?? null))' 'run.notes ?? null, null))' --timeout 0 --tests "node scripts/test-in-electron.mjs test/stage-records.test.ts --bail=1 -t paragraph" --out <scratch>/mutants-stage-records-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

**The seams the change touches, broken.** Seven seams of `daemon-gate.ts#GateSubject.gateRun` and `daemon-gate.ts#GateSubject.runGate` were broken: the call of `gate-leftovers.ts#runLeftovers`, the group it is handed, the folder it is handed, the `left` paragraph handed to `stage-records.ts#recordGate`, the `earlierLeft` paragraph handed to it, the call of `gate-leftovers.ts#withLeftClause`, and the earlier run's paragraph that `runGate` hands the second run. Each went red. The cases that held them are the cases of `apps/desktop/test/chain-gate-leftovers.test.ts` opening "are named in the record of a run that passed" (the call, the group and the `left` paragraph), "are named in the failure of a run that failed" (the clause) and "are named for each run of a gate run again for the load" (both `earlier` seams), and the case of `apps/desktop/test/chain-gate.test.ts` opening "runs the command with `TMPDIR`" (the folder). The driver `<scratch>/mutate5.py` called `agentic mutate src/daemon/daemon-gate.ts` with seven `--replace` pairs, `--timeout 0` and `--tests "node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts test/chain-gate.test.ts --bail=1 -t 'the processes a run of the broad gate left|S1 of #602'"`. After the summary below, the driver printed its own line `exit 0`.

```
python3 <scratch>/mutate5.py <scratch>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (84.5s)
```

**The runs of the phase**, at `8f15a5a4a`, each in `apps/desktop`. This phase is no last phase, so the set is each test file that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths: 365 files, the cases of the plan row and the files the phase changed among them. Of those, 294 are files of the layers `logic` to `pty`, and 71 are built-app files. The listing names every built-app file of the suite.

- `pnpm run typecheck` exited 0.
- `node scripts/test-in-electron.mjs $(cat <scratch>/unit-list.txt)`, over the 294 files, exited 1 with `Test Files  1 failed | 291 passed | 2 skipped (294)` and `Tests  1 failed | 3773 passed | 5 skipped (3779)`. The one failure was `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, in the case "archives a work item whose pane runs only where the archive names the pane: …", with `AssertionError: expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`. That case reads a pane's replayed output and runs no gate. `node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts`, run alone at the same commit, exited 0 with `Tests  8 passed (8)`. So it failed in one run of two, and this phase does not chase it.
- The built-app files belong to `test:app`, a command the *Verified by* cell does not name. The cell's own command, run on such a file without `OWLERY_BACKGROUND=1`, opens its windows in front of the person (`docs/testing.md` *The runs of a work item*). `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 with `Test Files  59 passed | 12 skipped (71)` and `Tests  439 passed | 18 skipped (457)`.
- The files whose cases this phase added or changed in the layers `process` and `daemon` ran slowed once (`docs/testing.md` *The runs of a work item*). `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts test/chain-gate.test.ts test/stage-records.test.ts` exited 0 with `Tests  44 passed (44)`.

**The promise on the real path** (S1): the case of `apps/desktop/test/chain-gate.test.ts` opening "runs the command with `TMPDIR`" ran in both of the runs above. It runs the gate with the command `apps/desktop/test/left-child.ts` gives, which leaves a real `/bin/sh` script. The daemon reads that script with the machine's `/bin/ps`, and the case reads `trail/gate.md` as the head commits it. Its role sessions are stand-ins, and the gate's stage calls none of them.

`agentory/config.json` declares no `Fast checks` key, so nothing ran in its place.
