# Phase 2: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## What this phase found

### Phase 5's modules, and gaps filled

- **Nothing row 2 stands on differs in the launcher modules as phase 5 left them.** `apps/desktop/scripts/suite-turn.mjs#suiteTurn` still gives `release` alone, a signal ends a waiting run at once, and the system frees its place, the turn and its slots with its process.
- **Gap filled: a vitest that exits with 128 and the number of `SIGINT`, `SIGTERM` or `SIGHUP` counts as ended by that signal.** S13 speaks of a vitest a signal ended, and S20 of one that ended with a code of its own. Vitest 4.1.12 catches `SIGTERM` and `SIGINT` and exits 143 or 130 itself, with its workers left at work, so the end the system reports is a code. Judged against S13. The proofer reads it.
- **Gap filled: the 10 seconds of S17 run from vitest's end.** The launcher waits for vitest itself without a bound, as at the commit read, since *Scope* item 3 has the ending come after vitest. A vitest that never ends at the signal keeps its launcher and its slots. The proofer reads it.
- **Gap filled: a process that an earlier reading showed stays one of the run after its parent has ended**, by its id and its start. H2 speaks of one reading, and a program of the system's that shows nothing would else be lost once the daemon it descends from ends. Judged against S10.
- **Gap filled: after one reading that worked, one that fails is made again until the bound.** S19 speaks of processes that cannot be read, which the first reading tells.

### Choices taken from `left to the build` rows

- **Row 11, the words.** `The launcher's run in <folder> left what did not end within 10 s: process <id>, process <id>.` and `The launcher could not read which processes its run in <folder> left, and ended none of them: <why>.` A run that ended all it left says nothing.
- **Row 12.** The processes are read again 100 ms after each reading's signals.
- **Row 15, further statements of R2.** The comment of `apps/desktop/scripts/test-in-electron.mjs` on `runVitest`, which said when the slots free. The proofer reads it.

### For phase 3

- `apps/desktop/scripts/suite-ends.mjs#endRunProcesses` takes the reading and the signal from its caller, and `#runProcesses` picks a run's processes by H2, for the launcher's own folder. H3 picks others, so the pick is what phase 3 adds; the loop with its bound, `#readProcesses` and `#processesOf` can serve both.
- A launcher that runs a break of `suite-ends.mjs` would signal the machine's processes by it where a signal reaches it. The breaks below ran in a clone, under a copy of the unbroken `scripts` folder beside it, over the one test file that hands the module its own reading and signal.
- `changelog.md` says under *What to know* that a run whose launcher was killed still leaves its processes, which phase 3 changes.
- `apps/desktop/test/left-programs.ts` holds the stand-ins for an app, its daemon and a program of the system's.

### Runs

The run on the real path, once for each signal, in `apps/desktop` with 10 slots: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/terminal-basics.test.ts`, beside the same over `test/new-inspection-view.test.ts`, each handed the person's shared temporary folder, with the launcher's files as `d79590df8` holds them, which no later commit of the phase changes. The signal went to the first launcher once `/bin/ps -axwwE` showed its app and its daemon, for `SIGINT` to the launcher's process group, as a terminal sends it. The readings before the signal:

- `SIGTERM`: vitest, the program that runs the case, the app with a GPU, a network and a renderer process, and the daemon, 7 processes that name the run's folder.
- `SIGHUP`: the same 7, and 2 `cat` of a pane that descend from the daemon and name nothing.
- `SIGINT`: the same 7, a stand-in for a CLI that names the folder, and a `caffeinate` and a `cat` that descend from the daemon and name nothing.

The launcher exited with 143, 1 and 130, after 0.9 s, 1.0 s and 0.4 s. At its exit, and 12 s later, no process named the folder, none of the ids read before still ran, and the folder was gone. The run beside passed with 4 cases each time.

In a sandbox that refuses the start of `/bin/ps`, made with `sandbox-exec`, `#readProcesses` gave `/bin/ps did not start: spawn EPERM`.

The narrow run took the 16 test files the listing named for the changed paths, without `scripts/suite-reads.mjs`, of which this phase adds a row and changes one, so that the listing gives the whole suite for it. Three cases of `apps/desktop/test/suite-ended-runs.test.ts` failed in it at the hook's limit, since their cleanup waited for a launcher's error output that vitest's stand-in still held open. The cleanup ends the stand-in first now. That file passed after it, at full speed and slowed, and the other 15 files passed in the narrow run.

### Seen red

The commands ran in `apps/desktop` of a clone, `scripts-safe` is a copy of the `scripts` folder at HEAD that runs the cases, and `<scratch>` is the crafter's scratch folder. S10's case was `seen red` for each of the three signals:

```
agentic red --timeout 600 --from 62a6544f6 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts -t S10" scripts/test-in-electron.mjs
agentic red: red (exit 1 with the paths as 62a6544f holds them, exit 0 at HEAD 6b8121ee; 0 of 1 paths did not stand at 62a6544f, and 0 files of HEAD's were taken out; 12.5s)
```

Each of the nine cases of that file, at `aac1e49a8`:

```
agentic red --timeout 900 --from 62a6544f6 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts" scripts/test-in-electron.mjs
agentic red: red (exit 1 with the paths as 62a6544f holds them, exit 0 at HEAD aac1e49a; 0 of 1 paths did not stand at 62a6544f, and 0 files of HEAD's were taken out; 82.8s)
```

The module, whose cases hold no code that stood before. This breaks which processes are a run's, how they are read, and the ending:

```
agentic mutate scripts/suite-ends.mjs --timeout 300 --out <scratch>/m-ends --tests "node scripts-safe/test-in-electron.mjs test/suite-ends.test.ts --bail=1" --replace 'if (above.has(each.pid) || found.has(each.pid)) return;' 'if (found.has(each.pid)) return;' --replace 'at = parents.get(at)) above' 'at = undefined) above' --replace 'known.has(identity(each)) || ' '' --replace 'for (const child of children.get(each.pid) ?? []) reach(child);' '' --replace '.filter(({ state }) => !state.startsWith("Z"))' '' --replace 'folder.replace(/^\/private(?=\/)/u, "")' 'folder' --replace 'LC_CTYPE: "UTF-8"' 'LC_CTYPE: "C"' --replace 'else if (running === null) return' 'else return' --replace 'now - since >= killAfterMs' 'false' --replace 'asked.set(identity(each), null);' '' --replace 'if (performance.now() + READ_AGAIN_MS >= until)' 'if (false)' --replace 'return `${pid} ${start}`;' 'return `${pid}`;' --replace 'if (error.killed === true) return' 'if (false) return' --replace 'resolve({ error: error instanceof Error ? error : new Error(String(error)), printed: "" });' 'throw error;' --replace 'if (run === RUNS_AGAIN || performance.now() >= until) return' 'if (true) return' --replace 'return processes.length === 0 ?' 'return false ?' --replace 'if (since === undefined) {' 'if (since === undefined && asked.size < 3) {' --replace '      signal(pid, name);' '      signal(pid, name === "SIGKILL" ? "SIGTERM" : name);' --replace '    try {\n      signal(pid, name);\n    } catch {' '    signal(pid, name);\n    try {\n    } catch {'
agentic mutate: 19 mutants, 19 red, 0 SURVIVED, 0 with no verdict (313.9s)
```

The seams of `test-in-electron.mjs#main` with `suite-ends.mjs#endRunProcesses` and of `#hearSignals` with vitest's process, and when the slots free, at `6b8121eec`:

```
agentic mutate scripts/test-in-electron.mjs --timeout 600 --out <scratch>/m-launcher --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts --bail=1" --replace 'if (run.signalled || end.ended) await' 'if (run.signalled) await' --replace 'if (run.signalled || end.ended) await' 'if (end.ended) await' --replace 'if (run.signalled || end.ended) await' 'if (run.signalled || end.ended) void' --replace 'ended: code === null || ENDED' 'ended: ENDED' --replace 'code === null || ENDED_BY_SIGNAL.includes(code)' 'code === null' --replace '  process.stderr.on("error", () => {});\n' '' --replace '  hearSignals(run);\n' '' --replace '      run.vitest = child;\n' '' --replace 'if (signal !== "SIGINT") run.vitest.kill(signal);' '' --replace '    status = end.status;\n' '    status = end.status;\n    release();\n'
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (308.7s)
```

The one that survived takes out the listener that keeps a write to a closed error output from ending the launcher. The case that held it wrote its one sentence directly before the exit. "waits, starts and ends its processes where nothing it says can be written" stands in its place, and the break is red at `aac1e49a8`. For one break the command prints its verdict first and the failed run after it, so the line below is the verdict:

```
agentic mutate scripts/test-in-electron.mjs --timeout 600 --out <scratch>/m-launcher3 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts --bail=1" --replace '  process.stderr.on("error", () => {});\n' ''
red: the cases failed against the mutation (exit 1) (55.2s)
```

A run that ended with a code of its own is not read (S20), and a signal before vitest's start removes the folder and ends the launcher (S18), held by cases that stood before:

```
agentic mutate scripts/test-in-electron.mjs --timeout 900 --out <scratch>/m-launcher2 --tests "node scripts-safe/test-in-electron.mjs test/suite-folder-runs.test.ts test/suite-turn.test.ts test/suite-environment.test.ts --bail=1" --replace 'if (run.signalled || end.ended) await' 'if (true) await' --replace '  run.folder = folder;\n' '' --replace '        process.kill(process.pid, signal);\n' ''
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (141.8s)
```

In these commands a line break within a pair is written `\n`.

Cases that drive another program:

- `apps/desktop/test/suite-ends.test.ts` "ends the app, its daemon and the program": the ending stands on all three programs running, shown reached by `allRun` of `apps/desktop/test/left-programs.ts` on the ids they wrote; the second reading stands on the daemon started anew running, shown by the `until` on its id; the read of what still runs stands on the ending's return, awaited before it.
- `apps/desktop/test/suite-ends.test.ts` "kills one that goes on": the ending stands on the programs running, shown by `allRun`; the second reading stands on the daemon alone running past its first signal, shown by the `until` on its note and on the others being gone.
- `apps/desktop/test/suite-ends.test.ts` "gives this process with its parent": the read of the child stands on its environment being shown, shown by the `until` on a reading that holds it.
- `apps/desktop/test/suite-ended-runs.test.ts` "leaves no process of its own at", "is ended so where vitest was ended by a signal" and "says in one line that its processes were not read": the signal stands on the app, its daemon and the system's program running, shown by `allRun`; the read of what still runs, of the folder and of what the launcher said stands on the launcher's end and its error output's close, awaited before it.
- `apps/desktop/test/suite-ended-runs.test.ts` "frees its slots once none": the signal stands on the first run's programs running and on the second run waiting for its slot, shown by `allRun` and by the `until` on what the second says; the read of the second's note stands on its vitest having started, shown by `allRun` on its programs; its end stands on the case's own `go`.
- `apps/desktop/test/suite-ended-runs.test.ts` "ends what started where the signal comes while vitest is being started": the signal is sent by the launcher's own start of vitest; the reads stand on the launcher's end, awaited before them.
- `apps/desktop/test/suite-ended-runs.test.ts` "goes on to its end where more signals come": the later signals stand on the launcher's first reading, shown by the `until` on its note, and that reading waits until the case has sent them.
- `apps/desktop/test/suite-ended-runs.test.ts` "waits, starts and ends its processes": the first run's end stands on the second holding the turn, shown by the `until` on the line the turn's port gives; the signal stands on the second's programs running, shown by `allRun`.
- `apps/desktop/test/left-programs.ts`: `allRun` holds the wait for the ids of the three programs.
