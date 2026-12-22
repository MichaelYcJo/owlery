# Phase 1: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

## What this phase found

The frame holds as HEAD holds it. No `chosen` row and no handover was left as something else.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **How the reading is factored (H1).** `apps/desktop/src/daemon/run-makers.ts#runState` gives `runs`, `ended` or `untold` from a folder's path. `apps/desktop/src/daemon/gate-folder.ts` holds the runs of its own process by their folder's name (`runHeld`), since the name tells the run by either path macOS gives the folder. `gate-folder.ts#runEnded` notes a run's end, and has two callers: `apps/desktop/src/daemon/gate-leftovers.ts#runLeftovers`, which the daemon's chain and the chain command's `gate` both call once the command has ended, and the folder's removal. So neither of the two runs of a check holds a copy of the step. A heavy command's run ends, for this reading, at its folder's removal, because the runner reads no processes.
- **How a case hands in a state.** `gate-leftovers.ts#earlierLeftoversOf` takes the reading of a state as its third argument, `runState` where none is given.
- **The bounds of *Scope* item 4.** Each program of the five files ends once its case's folder is gone, and none needed a bound of time. The stand-in of `apps/desktop/test/chain-handover-cut.test.ts` tests the folder its session was started in, and `apps/desktop/test/fixtures/checks-wait/gh.mjs` tests the file of its calls.
- **Further programs of the suite.** The same end was given to the two checks of `apps/desktop/test/gate-line-view.test.ts`, the held `ssh` of `apps/desktop/test/daemon-prerequisites.test.ts`, the shells of `apps/desktop/test/daemon-panes-claude.test.ts` and `apps/desktop/test/daemon-resume-cases.ts`, and the wait of `apps/desktop/test/left-processes.ts#leaves`. They were found by a search of `apps/desktop/test` for the loops `while` and `until` of a shell and for `setInterval`, which is a sample: a wait in another spelling was not looked for. `apps/desktop/test/fixtures/printer.sh` and `apps/desktop/test/fixtures/claude-stand-in/prompt.cjs` were left as they are, since each runs in a pane and ends with its terminal.

**Gap of the frame, filled: a process that names the folders of several runs.** H1 gives the state of one folder. A process that names a path in a live run's folder is left out, with what descends from it, whatever other run's folder it names and whatever its parent is. The grounds are H2's sentence that such a process is never ended, nor what descends from it. The round reads the result, in the case of `apps/desktop/test/gate-leftovers.test.ts` that opens "leave out a process that names a path in the folder of a run that runs".

**What phases 2 and 3 need.**

- After `runLeftovers` was called, `runState` gives `ended` for the run whose command just ended, in the process that made its folder, while the folder still stands. In every other process that run reads as `runs` until the folder is gone or the maker has ended.
- `apps/desktop/test/left-processes.ts#spinsLeft` names a folder with no maker's id, so its process is `untold` and is counted. A case that expects Owlery to end such a process needs a folder named for an ended process, as `apps/desktop/test/run-makers.test.ts#endedId` gives one.
- A real path run of a `gate` beside a live one needs a daemon that lets three heavy commands run at once, since the live `gate` holds a turn. The run below gave the built daemon `OWLERY_MACHINE` with `cores` 4 and `load` 9, and `{"heavyCommands":3}` in the run folder's `limits.json`. The second run asks to run alone and waits for the live `gate` to end, so the line of the run again is read before that `gate` is let go.

**The case of #1781 opens both editions of `docs/architecture.md`** through `apps/desktop/test/own-repository.ts#ownPath`, so `scripts/suite-reads.mjs` names it among their readers. `PATH_READERS` holds them, where the English edition stood already, and not `SUITE_READERS`, whose documents make a change of documents alone run the suite.

**The run on the real path for #1760**, at `d84964dd7`: the daemon and the chain command `node build.mjs` built, in temporary repositories, with the runs' folders under `/tmp`. Three processes of the built `gate` asked one daemon: one still ran, one was killed with `SIGKILL`, and the third failed under the load. The first two had each left a detached process with parent 1 that names its run's folder. The third's error output named the killed run's process, 2644, alone, and the live run's process, 1703, still ran. No kept file holds the script, so the block gives the line as the third printed it.

```
<built chain command> gate
The broad gate failed while the machine was over its load, and runs once more, alone; 1 process left by earlier runs was running, using 0.0 cores (pid 2644).
```

**What was seen red.** The case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` that opens "leave out a process that a `gate` which still runs detached" was seen red against the code before the change: the line named two processes where none was due.

```
agentic red --from 128975afc --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts --bail=1 -t still.runs.detached'" apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/src/daemon/gate-folder.ts apps/desktop/src/daemon/gate-folders-left.ts
agentic red: red (exit 1 with the paths as 128975afc holds them, exit 0 at HEAD d84964dd7; 0 of 3 paths did not stand at 128975afc, and 0 files of HEAD's were taken out; 80.0s)
```

In the mutation runs below, `<n>` stands for `node scripts/test-in-electron.mjs`, run with `--cwd apps/desktop`.

In `gate-leftovers.ts`, the seams broken were the filter on a live run, the call of `runEnded` in `#runLeftovers`, the reading of every folder a command line names, and the default reading of a state. The third survived, since the case named the live run's folder last. The case now holds both orders, and the second block shows the break red either way.

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --replace 'stateOf(folder) === "runs"' 'false' --replace '  runEnded(folder);\n' '' --replace 'map(([, name = ""]) => join(parent, name))' 'slice(-1).map(([, name = ""]) => join(parent, name))' --replace '=> RunState = runState)' '=> RunState = () => "untold")' --tests "<n> test/gate-leftovers.test.ts test/run-makers.test.ts --bail=1"
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (6.2s)
```

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --replace 'map(([, name = ""]) => join(parent, name))' 'slice(-1).map(([, name = ""]) => join(parent, name))' --replace 'map(([, name = ""]) => join(parent, name))' 'slice(0, 1).map(([, name = ""]) => join(parent, name))' --tests "<n> test/gate-leftovers.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

The call of `runEnded` in `#runLeftovers`, as the daemon's chain reaches it, is held by the case of `apps/desktop/test/chain-gate-leftovers.test.ts` that opens "are named where a run of the same daemon left them".

```
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --replace '  runEnded(folder);\n' '' --tests "<n> test/chain-gate-leftovers.test.ts --bail=1 -t same.daemon"
red: the cases failed against the mutation (exit 1) (24.3s)
```

In `gate-folder.ts`, the breaks were the noting of a run at its folder's making, its end at the removal, and the answer of `#runHeld`.

```
agentic mutate apps/desktop/src/daemon/gate-folder.ts --replace '    held.add(basename(folder));\n' '' --replace '    runEnded(folder);\n    try {' '    try {' --replace 'return held.has(name);' 'return true;' --tests "<n> test/run-makers.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.6s)
```

In `run-makers.ts`, the breaks were the heavy command's prefix, the form of the id, and each arm of `#runState`, `#makerGone` and `#folderGone`.

```
agentic mutate apps/desktop/src/daemon/run-makers.ts --replace '|${HEAVY_FOLDER_PREFIX})' ')' --replace '([1-9][0-9]*)-.`' '([0-9]*)-`' --replace 'if (maker === null) return "untold";' 'if (maker === null) return "ended";' --replace 'if (maker === process.pid) return' 'if (false) return' --replace 'if (makerGone(maker)) return "ended";' '' --replace 'folderGone(folder) ? "untold" : "runs"' '"runs"' --replace 'code === "ESRCH"' 'code !== undefined' --replace 'code === "ENOENT"' 'code === "EPERM"' --tests "<n> test/run-makers.test.ts --bail=1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (9.3s)
```

In `gate-folders-left.ts`, the breaks were the bound to a check's run's folder, now that `makerOf` reads both prefixes, and the call of `makerGone`.

```
agentic mutate apps/desktop/src/daemon/gate-folders-left.ts --replace 'name.startsWith(GATE_FOLDER_PREFIX) ? makerOf(name) : null' 'makerOf(name)' --replace '!makerGone(maker)' 'false' --tests "<n> test/gate-folders-left.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

The case of #1781 fails where either edition loses the heavy command's folder.

```
agentic mutate docs/architecture.md --replace 'or the folder `owlery-heavy-` the runner makes' 'and no other' --tests "<n> test/gate-leftovers.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (4.1s)
```

```
agentic mutate docs/architecture.ko.md --replace '나 실행기가 무거운 명령마다 만드는 폴더 `owlery-heavy-` 안의' ' 안의' --tests "<n> test/gate-leftovers.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.0s)
```

**The runs of the phase**, in `apps/desktop`. `node apps/desktop/scripts/tests-reading.mjs` names every test file for `scripts/suite-reads.mjs`, since a guard of every layer imports it, and no agent runs the whole suite. So the files are those the command prints for the other changed paths, with the test files that read `scripts/suite-reads.mjs` or the whole tree for their fact: `repository-gate`, `tests-reading`, `reach-guard`, `gate-course`, `case-candidates`, `citations` and `file-sizes`. The block gives them at `d84964dd7`, those of `test:unit` in two runs and those of `test:app` in one. The files of `test:app` that skipped are gated on a variable of their own.

```
xargs node scripts/test-in-electron.mjs < <the first half of the files of test:unit>
Test Files  94 passed (94); Tests  1033 passed (1033); exit 0
xargs node scripts/test-in-electron.mjs < <the second half>
Test Files  1 failed | 91 passed | 1 skipped (93); Tests  1 failed | 1058 passed | 1 skipped (1060); exit 1
xargs node scripts/test-in-electron.mjs < <the files of test:app>
Test Files  60 passed | 12 skipped (72); Tests  441 passed | 18 skipped (459); exit 0
```

The case that failed is the first of `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, which read the pane's output without the line printed before the archive. Issue #1155 holds it, the case runs no check, and the file passed when it ran alone after (8 tests, exit 0).

`ae214a088` changes comments alone. The typecheck, the documents' check and the files of the reading ran again there.

```
pnpm run typecheck
exit 0
node scripts/test-in-electron.mjs test/run-makers.test.ts test/gate-folders-left.test.ts test/gate-leftovers.test.ts test/gate-folder.test.ts test/chain-gate-leftovers.test.ts test/chain-command-gate-leftovers.test.ts test/chain-command-gate-folders.test.ts test/daemon-gate.test.ts test/citations.test.ts
Test Files  9 passed (9); Tests  75 passed (75); exit 0
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

Of the programs that got an end of their own, two were run outside the suite and seen to end once their folder or file was gone: the stand-in `gh` that never answers and the shell of `chain-handover-cut.test.ts`. The others were read, and no case holds any of these ends.
