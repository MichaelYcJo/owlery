# Phase 2: 1798715303-the-machine-figures-and-ends-hold

## What this phase found

**What a later reader stands on.**

- `apps/desktop/src/daemon/command-memory.ts` holds `watchMemory(pid, { onRead, limitMs })` and `footprintOf(printed, pid)`. `heavy-runs.ts` keeps the runs' file alone. The four callers are `chain-command-own-ends.ts`, `chain-command-stages.ts`, `daemon-gate.ts` and `ready-setup-run.ts`.
- `test/ps-stand-in.ts` gains `programStandsIn`, which is `psStandsIn` for any program's path, and `memoryWasRead`, which leaves `footprint` as it is and says once a reading gave a figure. A case that ends a command after that stands on no time.

**What the measuring costs** (the second *Done when* of #2226), read on a Mac of ten cores beside the work of other agents, with the arguments the module uses.

- 334 readings over one run of six files of the suite, at loads of 16 to 34, took 0.14 s at the median, 0.23 s at the 95th percentile and 0.33 s at most. macOS marked 9 of their sums as perhaps wrong.
- 20 readings over a run of the whole suite, of 13 to 21 processes at a load of 17 to 20, took 0.42 s at the median and 0.69 s at most, and one sum was marked.
- A reading starts with the command. The next ones follow after pauses of 0.1, 0.2, 0.4, 0.8, 1.6, 3.2 and then 5 s, or after 20 times what the last one took where that is longer. So a reading of 0.14 s is followed after 5 s, and one of 0.42 s after 8.4 s. The one before took 21 ms at the median, by the comment this phase removes, and came every 5 s.
- A process that worked in a loop while 120 readings of it were started one after another never stood still for longer than 28 ms, and it stood stopped after none of the 81 that were killed half way.

**What the figure is now.** Four processes held one block of 64 MiB: the reading before gave 343 MiB in the last run below, and this one under 160. A process whose 96 MiB macOS had compressed read 2 MB before and 98 MiB now. In the run of the six files the highest figure was 1106 MiB, where the sum of `/bin/ps` was 860, so the new figure can be the higher one. The old one left out what macOS had compressed.

**Gaps of the frame, filled**, each for the round to read.

- macOS says itself, on the line of the sum, where an error can have made it wrong. S5 does not name that answer. It counts for nothing, since one such sum stood 12 percent above the sum of the processes' own lines, which nothing shared explains.
- `stop` ends a reading under way. The frame does not say what becomes of it. A reading that ran on would hold the chain command's own end for up to its limit.
- The time a reading took counts for no more than its limit. A Mac that slept during one would otherwise put the next one off for 20 times the sleep.

**Choices the frame left open** (`frame/plan.md` *Alternatives considered*, the row on names and limits). One reading may take 10 s, as the readings of `/bin/ps` without a limit of their caller's. The program's text is read and not its JSON: `footprint` writes its JSON into a file it is given alone, and refused `/dev/stdout` and `/dev/fd/3`.

**Beside the frame.** `docs/design.md` said that the dialog reads "not read" where no reading was made. A run of an earlier build had one, so it now says where there is no such figure. The Korean edition said so already. `docs/architecture.md` states the bound as what a reader can check, that the next reading waits at least 20 times as long as the last one took. The row of `## Rule changes` says at most a twentieth of the time, which the first reading of a very short run passes.

**The runs**, each exit 0 but where it says otherwise. The files were taken by `git grep -l` over `apps/desktop/test` for each changed source file, field and helper, beside those the plan's cell names.

- At `9926517f5`: `heavy-run-memory`, `command-memory`, `heavy-run`, `heavy-run-command`, `heavy-run-killed`, `ready-setup-run-pty`, `ready-setup-run`, `daemon-machine`, `view-machine`, `machine-turns`, `process-list`, `leftover-ends`, `scratch-folders`, `held-daemon-guards`, `chain-gate`, `machine-dialog`, `citations`, `file-sizes`, `reader-rows`, `tests-reading`: 279 passed and 1 failed. The one was a new case of `heavy-run-memory` that answered a reading later than it meant to, which the next commit mends.
- At `bff348356`: `command-memory`, `heavy-run-memory`, `heavy-run`, `citations`, `reader-rows`, `file-sizes`: 52 passed; `chain-gate`, `ready-setup-run-pty`: 30 passed; `pnpm run typecheck` in `apps/desktop`.
- At `dae4e65dc`, which changes one comment: `chain-command-gate-leftovers`, `chain-command-stages`, `chain-command-own-ends`, `chain-handover-cut`, `heavy-run-killed`, `process-list`, `leftover-ends`, `scratch-folders`, `held-daemon-guards`, `command-memory`, `heavy-run-memory`, `citations`, `file-sizes`, `reader-rows`, `tests-reading`, `layers`, `case-candidates`, `case-candidates-new`, `themes`, `role-bundle-shared-skills`, `role-bundle-texts`: 317 passed. `node apps/desktop/scripts/case-candidates.mjs --new 15174f800` printed no line.
- At `721a6bce7`, which changes the comment that opens `process-list.test.ts`: `process-list`, `citations`, `file-sizes`: 33 passed. `node scripts/documents-check.mjs` exited 0.

The real path of the phase is "counts a block that four of its processes share once (S4)" of `command-memory.test.ts`, with the Mac's own `footprint`.

**Seen red.** The units of `command-memory.ts`, over the cases with a stand-in:

```
agentic mutate apps/desktop/src/daemon/command-memory.ts <16 pairs of --replace> --tests "<scratch>/suite.sh test/heavy-run-memory.test.ts --bail 1" --out <scratch>/mut1
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (111.7s)
```

`<scratch>` is the builder's scratch directory, and `suite.sh` starts the suite's launcher with its arguments. The pairs broke: the argument for what the command started; the check that the process asked for is in the answer; the refusal of a marked sum, of several processes with no sum and of a figure of 0; the refusal of a failed run and of a start macOS refuses; the sum taken from macOS and not from the lines; the wait of 20 times and its cap; the doubling's end at 5 s; the highest; and at `stop` the timer, the end of the reading, its signal and its answer.

The seams were broken by hand, each break undone from a copy, in three turns of only the cases that watch them:

- Turn 1, seven breaks, 7 failed of 7 run: in `command-memory.ts`, the sum of the lines, which read 270 MiB for the shared block, and the limit of a reading; in `heavy-runs.ts`, the `peakMemory` of null, and the reading of an earlier build's figure; the figure handed on by `ready-setup-run.ts`, `daemon-gate.ts` and `chain-command-stages.ts`.
- Turn 2, one break, and the reading of `15174f800` in the place of the new one in a copy of S4's case, 2 failed of 2 run: `turn-socket.ts` takes `peakMemory` for the figure; the old reading gave 343 MiB.
- Turn 3, one break, 1 failed of 1 run: the figure handed on by `chain-command-own-ends.ts`.

Cases that drive another program:

- `apps/desktop/test/command-memory.test.ts` "counts a block that four of its processes share once": the start of the reading at line 55 stands on the four processes holding the block, shown reached by the wait for the mark each writes after it read the block, at line 53; the reads at lines 59 and 60 stand on a reading's end, shown reached by the wait at line 57.
- `apps/desktop/test/command-memory.test.ts` "is not read where the program does not end in its time": the read at line 71 stands on the end of the stand-in, shown reached by the wait at line 70. Its limit of 300 ms is the case's fact.
- `apps/desktop/test/command-memory.test.ts` "goes to the daemon with the end of a pane's broad gate": the file that lets the gate end, at line 85, stands on a reading's end, shown reached by `memoryWasRead` at line 84; the read at line 87 stands on the gate's end, shown reached by `await gate` at line 86.
- `apps/desktop/test/heavy-run.test.ts` "keeps one line for the run in the run folder's file": the file that lets the command end, at line 143, stands on a reading's end, shown reached by the wait at line 141; the reads of the run's line stand on the line written, shown reached by the end of the command at line 144 and the wait at line 145; the read at line 184 stands on the daemon's answer, shown reached by `await older.end` at line 183.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "runs the command in the login shell": the ask at line 87 that ends the first start stands on a reading's end, shown reached by `memoryWasRead` at line 86; the reads of the runs' file stand on the run's end, shown reached by `await run` at line 98.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell and the job it leads once the command runs past its bound": the change takes its read of the memory away. The reads of what ended stand on `await run` and the wait at line 120.
- `apps/desktop/test/chain-gate.test.ts` "runs a broad gate that failed while the machine was over its load once more": the file that lets the first run end stands on its mark and a reading's end, shown reached by the wait at line 310; the read of the runs' file at line 339 stands on the chain at rest, shown reached by the wait for `rested`.
- none in `apps/desktop/test/heavy-run-memory.test.ts`: no process; `apps/desktop/test/process-list.test.ts`: a comment; `apps/desktop/test/ps-stand-in.ts`: its helper only listens; `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/screenshots-app.ts`: a file of runs the case writes before it asks; `apps/desktop/test/heavy-run-command.test.ts`, `apps/desktop/test/heavy-run-killed.test.ts`, `apps/desktop/test/machine-turns.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`: a field's name.
