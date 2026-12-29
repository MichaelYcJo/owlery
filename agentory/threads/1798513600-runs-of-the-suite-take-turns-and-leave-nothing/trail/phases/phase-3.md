# Phase 3: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## What this phase found

### What the selection decides by

`apps/desktop/scripts/suite-ends.mjs#killedRunsProcesses` picks a process only by a folder it names, and `#killedFolder` decides whether the launcher of that folder's run was killed. A run whose launcher lives is not picked by its own folder, whatever it does, since the launcher starts vitest and lives as long as it, so each reading that shows a process of the run shows its launcher too. No decision turns on the file `command` saying that a vitest runs, so a file that is half written, empty or absent changes nothing.

- **Gap filled: a process that holds the id and started no later than the folder was made is the launcher, whatever the system shows of it.** H3 tells it by `test-in-electron.mjs` in its arguments, which a reading can fail to show. Both hold a run back from the selection. Judged against S24. The proofer reads it.
- **Gap filled: where the reading shows no process with the id, the system is asked for the id once more**, and the run is left where one holds it. Judged against S24. The proofer reads it.
- **Gap filled: a launcher that has exited and was not read by its parent, or that `/bin/ps` shows as exiting, is dead.** Its ports are free by then, so the next run can hold its slots and read it still. Judged against S23. The proofer reads it.
- **Gap filled: a folder whose file `command` says `none` is no killed run's.** H3 says that a launcher which ends by itself takes its folder with it. Where that removal fails, the folder stands with that file, and S24 leaves alone what such a run left. The proofer reads it.
- **Gap filled: a folder of another person's is passed by**, as `apps/desktop/scripts/suite-folders-left.mjs` passes it, since the system refuses each signal and every run would wait 10 seconds. The proofer reads it.
- **Departure from H3: a process of process 1's whose arguments name a path inside the folder is picked only where its environment names one too, or where the system shows none.** An editor that a person opens a file of the folder in is started by the system and has process 1 for its parent, and H3 as stated would end it with the person's other windows. What H3's rule is for, a program of the system's, shows no environment. Judged against S24. The proofer reads it.
- **Gap filled: the command line is read apart from the environment, by a second `/bin/ps` beside the first**, since a command that searches for `OWLERY_TEST_APP=<folder>/app` holds the same text as a process that has the variable. S27 counts both as one reading. Judged against S24. The proofer reads it.
- **Gap filled: the ending waits until the parent of each ended process has read its end**, where H2 counts such a process as gone. The removal of the folder asks the system for vitest's id, and would leave the folder. Judged against S23. The proofer reads it.
- **Gap filled: the removal of the folders takes the folders to keep from the ending**, `apps/desktop/scripts/suite-folders-left.mjs#removeLeftSuiteFolders`, since a run whose vitest has ended and whose app has not would lose its folder. Judged against S26. The proofer reads it.
- **Row 11, the words.** `The launcher ended what the run in <folder> left, whose launcher was killed.`, `The run in <folder>, whose launcher was killed, left what did not end within 10 s: process <id>.` and `The launcher could not read whether a run whose launcher was killed left processes, and ended none: <why>.`
- **No further statement of R3** stood outside the lists of the frame. The heads of the test files that named the removed case are rewritten with it.

### For a run over a break, and for the cases

- A launcher that holds a break of `apps/desktop/scripts/suite-ends.mjs` signals by it at each start that asks for slots, and no longer at a signal alone. The breaks ran in a clone, over `apps/desktop/test/suite-ends.test.ts` alone, under `scripts-safe`, a copy of the `scripts` folder as `8b44f83e6` holds it.
- `apps/desktop/test/left-programs.ts#READS_OWN`, loaded into each launcher that the cases start with slots of its own, shows that launcher the case's processes alone and refuses a signal to any other. The breaks of the launcher ran over those cases only.
- A stand-in for vitest is a shell, whose environment macOS does not show, so `apps/desktop/test/electron-stand-in.ts#NAMES_ITS_RUN` has it name the run's folder in its arguments.
- `apps/desktop/test/test-failures.test.ts` starts a launcher that asks for slots and reads the machine as any run does.

### Runs

The run on the real path, in `apps/desktop` with 10 slots at `8f8193823`, whose `scripts` folder no later commit of the phase changes, each run handed the person's shared temporary folder: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/terminal-basics.test.ts`, beside the same over `test/new-inspection-view.test.ts`. Before the kill `/bin/ps` showed 8 processes of the first run: vitest, the program that runs the case, the app with a GPU, a network and a renderer process, the daemon, and a `cat` that descends from the daemon and names nothing. After `SIGKILL` to its launcher all 8 still ran. The selection, read with no signal behind it, gave those 8 and none of the 7 processes of the run beside. Then `node scripts/test-in-electron.mjs test/suite-folders-left.test.ts` started. It named the killed run's folder in one line, and the first reading that showed its vitest showed none of the 8, no process that named the folder, and the 7 of the run beside with their launcher. It passed with 15 cases, the folder under `/tmp` was gone, and the run beside passed with 4.

The selection was also read about 150 times through a live run of `test/suite-ends.test.ts`, from its launcher's start to its end, with the launcher suspended for 20 of the readings, and as often through one of `test/suite-folder-runs.test.ts`. It gave no process by the folder of either run.

The narrow run took the test files the listing named for the changed paths and `test/suite-folder.test.ts`: 20 files, 228 cases, passed. The four files of the layer `process` that the phase changes passed slowed.

### Seen red

The commands ran in `apps/desktop` of the clone, and `<scratch>` is the crafter's scratch folder. S23's cases, S26's and S27's, and the case of `apps/desktop/test/suite-turn.test.ts` that holds S23 were `seen red` against the code before the phase:

```
agentic red --timeout 600 --from 8b44f83e6 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t S23" scripts/test-in-electron.mjs scripts/suite-turn.mjs scripts/suite-ends.mjs scripts/suite-folders-left.mjs
agentic red: red (exit 1 with the paths as 8b44f83e holds them, exit 0 at HEAD 8f819382; 0 of 4 paths did not stand at 8b44f83e, and 0 files of HEAD's were taken out; 9.2s)
```

```
agentic red --timeout 600 --from 8b44f83e6 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t S26" scripts/test-in-electron.mjs scripts/suite-turn.mjs scripts/suite-ends.mjs scripts/suite-folders-left.mjs
agentic red: red (exit 1 with the paths as 8b44f83e holds them, exit 0 at HEAD 8f819382; 0 of 4 paths did not stand at 8b44f83e, and 0 files of HEAD's were taken out; 8.9s)
```

```
agentic red --timeout 600 --from 8b44f83e6 --tests "node scripts-safe/test-in-electron.mjs test/suite-turn.test.ts -t S23" scripts/test-in-electron.mjs scripts/suite-turn.mjs scripts/suite-ends.mjs scripts/suite-folders-left.mjs
agentic red: red (exit 1 with the paths as 8b44f83e holds them, exit 0 at HEAD 8f819382; 0 of 4 paths did not stand at 8b44f83e, and 0 files of HEAD's were taken out; 7.5s)
```

This breaks what `#killedRunsProcesses`, `#killedFolder`, `#readWithArguments` and `#endKilledRuns` decide by, at `38ce6292c`:

```
agentic mutate scripts/suite-ends.mjs --timeout 300 --out <scratch>/m-ends --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts --bail=1" --replace ' || entry.uid !== process.getuid?.()' '' --replace '!entry.isDirectory() || ' '' --replace 'if (readFileSync(join(folder, COMMAND_FILE), "utf8") === NOT_RUNNING) return undefined;' '' --replace 'return unheld(id) ? folder : undefined;' 'return folder;' --replace 'if (exited(holder) || holder' 'if (holder' --replace ' || holder.state.includes("E")' '' --replace 'holder.text.includes(LAUNCHER) || ' '' --replace ' || Date.parse(holder.start) <= made' '' --replace 'return environment.trim() === "" || killedIn(environment) !== undefined ? killedIn(args) : undefined;' 'return killedIn(args);' --replace 'environment.trim() === "" || ' '' --replace ' || parent !== 1' '' --replace 'if (args === undefined || !text.startsWith(args)) return undefined;' 'if (args === undefined) return killedIn(APP_FOLDER.exec(text)?.[1] ?? "");' --replace 'const environment = text.slice(args.length);' 'const environment = text;' --replace 'if (before !== undefined) return before.folder;' '' --replace 'if ("unread" in whole) return whole;' 'if ("unread" in whole) return { processes: [] };' --replace 'if ("unread" in alone) return alone;' 'if ("unread" in alone) return whole;' --replace 'running = pick(got.processes, asked);' 'running = pick(got.processes, asked).filter(({ each }) => !exited(each));' --replace '-[A-Za-z0-9]{6}(?=/)`' '-[A-Za-z0-9]{6}`' --replace 'return left.length > 0;' 'return false;' --replace 'say(left.length > 0 ?' 'say(false ?' --replace 'ended none: ${ended.unread}.`);' 'ended none.`);' --replace '.map(({ index: from }) => ({ path: upTo.slice(from), id }))' '.slice(-1).map(({ index: from }) => ({ path: upTo.slice(from), id }))' --replace 'each.folder === folder' 'true' --replace 'found.filter(({ each }) => !exited(each))' 'found'
agentic mutate: 24 mutants, 22 red, 2 SURVIVED, 0 with no verdict (72.5s)
```

The two that survived take the last place a path can begin in place of each, and name a process that has exited as one that still runs. "are each whose app folder stands in such a run's folder" has a path with a space before a `/` now, and "names each run whose process still runs" a process that has exited. Both breaks are red at `8f8193823`:

```
agentic mutate scripts/suite-ends.mjs --timeout 300 --out <scratch>/m-ends2 --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts --bail=1" --replace '.map(({ index: from }) => ({ path: upTo.slice(from), id }))' '.slice(-1).map(({ index: from }) => ({ path: upTo.slice(from), id }))' --replace 'found.filter(({ each }) => !exited(each))' 'found'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

"ends its programs, says so in one line with its folder" was changed after those runs, so that no launcher of another worktree ends the programs it starts. It is red at breaks of the app folder's reading, of a free id and of the start's comparison:

```
agentic mutate scripts/suite-ends.mjs --timeout 300 --out <scratch>/m-ends4 --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts -t ends.its.programs --bail=1" --replace 'const named = killedIn(APP_FOLDER.exec(environment)?.[1] ?? "");' 'const named = undefined;' --replace 'return unheld(id) ? folder : undefined;' 'return undefined;' --replace ' || Date.parse(holder.start) <= made' ''
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

The seams of `apps/desktop/scripts/test-in-electron.mjs#main` with `#endKilledRuns` and `#removeLeftSuiteFolders`, the last of the six a removal that begins before the ending, then what `apps/desktop/scripts/suite-turn.mjs#suiteTurn` says of a run that asked, then the folders a removal keeps, at `8f8193823`:

```
agentic mutate scripts/test-in-electron.mjs --timeout 600 --out <scratch>/m-launcher --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t launcher.was.killed.left --bail=1" --replace 'turn.asked ? await endKilledRuns({ say }) : [];' '[]; if (turn.asked) void endKilledRuns({ say });' --replace 'turn.asked ? await endKilledRuns({ say }) : [];' '[];' --replace 'turn.asked ? await endKilledRuns({ say }) : [];' 'await endKilledRuns({ say });' --replace 'await endKilledRuns({ say })' 'await endKilledRuns({ say: () => {} })' --replace 'removeLeftSuiteFolders({ kept })' 'removeLeftSuiteFolders()' --replace '    const kept = turn.asked' '    if (shared && !measuresAlone(process.env)) await removeLeftSuiteFolders(); process.env.OWLERY_TEST_ALONE = "1";\n    const kept = turn.asked'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (44.2s)
```

```
agentic mutate scripts/suite-turn.mjs --timeout 600 --out <scratch>/m-turn --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t S27 --bail=1" --replace 'return { ...none, asked: true };' 'return none;' --replace 'return { asked: true, release };' 'return { asked: false, release };' --replace 'const none = { asked: false,' 'const none = { asked: true,'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.6s)
```

```
agentic mutate scripts/suite-folders-left.mjs --timeout 600 --out <scratch>/m-left --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t keeps.the.folder --bail=1" --replace 'keeps.has(name) || ' ''
red: the cases failed against the mutation (exit 1) (5.4s)
```

In these commands a line break within a pair is written `\n`.

Cases that drive another program:

- `apps/desktop/test/suite-ends.test.ts` "tells the command line of a process from its environment": the read stands on the child running its own program, shown by the `until` on a reading that holds its environment and its arguments.
- `apps/desktop/test/suite-ends.test.ts` "ends its programs, says so in one line with its folder": the ending stands on the programs of both runs running, shown reached by `allRun` of `apps/desktop/test/left-programs.ts`; the read of what still runs stands on the ending's return, awaited before it.
- `apps/desktop/test/suite-ended-runs.test.ts` "is ended by the next run that waited for its slots": the kill stands on the first run's programs running and on the second run waiting for its slot, shown by `allRun` and by the `until` on what the second says; the read of the second's note and of what still runs stands on the second's vitest having started its programs, shown by `allRun`; the second's end stands on the case's own `go`; the read of the folder under `/tmp` stands on its removal, shown by the `until` on its absence.
- `apps/desktop/test/suite-ended-runs.test.ts` "is read once by a run that asked for slots": the read of the launcher's note stands on its vitest having started, which follows the reading, shown by `allRun`; the read of what it said stands on its end and its error output's close, awaited before it.
- `apps/desktop/test/suite-ended-runs.test.ts` "keeps the folder of a run whose process still runs": the reads of the signals, of what was said and of where the removal looked stand on the launcher's end, awaited before them.
- `apps/desktop/test/suite-ended-runs.test.ts` "frees its slots once none" and "waits, starts and ends its processes": changed in what their launchers read alone, and their waits stand as before.
- `apps/desktop/test/suite-turn.test.ts` "starts when the holder is killed": the kill stands on the second run waiting, shown by the `until` on what it says; the read of the first's vitest stands on the second's vitest having started, shown by the `until` on its mark.
- none in `apps/desktop/test/suite-folder-runs.test.ts`: it loses a case, and no case of it is changed; `apps/desktop/test/left-programs.ts` and `apps/desktop/test/electron-stand-in.ts`: what a launcher and a stand-in load, with no act and no wait.
