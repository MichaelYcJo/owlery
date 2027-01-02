# Phase 1: 1798715303-the-machine-figures-and-ends-hold

## What this phase found

**What the later phases stand on.**

- `apps/desktop/src/daemon/process-list.ts` holds `runPs(args, { limitMs, env })`. It never rejects. It gives `own`, the id of the run's process; `printed`, empty where the run did not end by itself; and `error`, null at exit code 0. `wholeList(run)` gives what a run over every process printed, or null where the run failed or the list lacks the line of the run's own process.
- For H4, phase 4's: `childrenOf` gives null also where `/bin/ps` exits with 0 and prints an empty or a cut list. The frame names the refused start and the time alone. An empty list read as "nothing runs" would end a process with its agents unseen, which *Scope* item 3 rules out. The filter on the parent's id is as it was.
- For phase 2: `heavy-runs.ts#watchMemory` changed in its call alone. `test/heavy-run-memory.test.ts` now stands in for `runPs`, and its helpers `answer` and `pass` are async, since an answer reaches the watch one step later than the callback did.
- `test/ps-stand-in.ts#psStandsIn` puts a shell command line or a refusal in the place of each `/bin/ps` the case's own process starts. `readings` of `test/leftover-ends.test.ts` stood for the first half of that and now calls it.
- No `changelog.md` stands yet. The first pull request holds phases 1 and 2, so its fragment falls to phase 2. What this phase gives a person: the broad gate of a pane that runs in a sandbox goes on where it stopped with `spawn EPERM`, and its record says that what the run left was not read.

**Choices the frame left open.**

- The limits (`frame/plan.md` *Alternatives considered*, the row on names and limits). A caller that had a limit keeps it: 2 s for `childrenOf` and `couldHaveWritten`, 5 s for an agent's memory, 10 s for the leftovers of a gate. The three that had none, `watchMemory`, `endGroups` and `endCut`, take 10 s. A late reading of the leftovers is told as "`/bin/ps` gave no whole answer within 10 seconds", where it was told as ended by SIGTERM.
- At its limit a run is sent SIGKILL and the reading settles without waiting for the end. A program that the system does not end would otherwise hold the caller, which S3 rules out.
- S1's reason: "`/bin/ps` did not start, since macOS refuses it, as it does inside a sandbox: spawn EPERM".
- A gap of the frame, filled: S2 keeps what two callers do where the reading failed, and both leave programs running without a word. The spawn's rule on a list that is refused asks that this be said. `endCut` and `endGroups` therefore write one line to the daemon's log each. What they end is unchanged.
- `scripts/suite-reads.mjs` gains two entries: the case on the one module reads `apps/desktop/src` as text, and S1's case bundles `src/daemon/chain-main.ts`.

**The runs**, each exit 0. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/process-list.ts` names 453 files, since the daemon imports the module, so the files were taken by `git grep -l` over `apps/desktop/test` for each changed source file and unit, beside those the cell names.

- At `183522ca5`: `process-list`, `gate-leftovers`, `leftover-ends`, `heavy-run-memory`, `scratch-folders`, `held-daemon-guards`, `chain-command-gate-leftovers`, `reader-rows`, `citations`: 143 passed. S1's case among them runs the gate in a real sandbox with the Mac's own `/bin/ps`.
- At `183522ca5`: `held-stop`, `held-daemon`, `stop-limit`, `machine`, `machine-du`, `daemon-machine`, `ready-setup-run`, `ready-setup-run-pty`, `chain-handover-cut`, `chain-gate-closed`, `chain-gate-leftovers`, `chain-gate`, `daemon-scratch-left`, `heavy-run`, `heavy-run-command`, `heavy-run-killed`, `chain-command-run-end`, `chain-command-stages`, `chain-command-own-ends`, `daemon-ready-worktree`, `daemon-client`, `daemon-control`, `file-sizes`, `run-makers`, `role-bundle-shared-skills`, `tests-reading`: 385 passed.
- At `1e8056aa8`: `process-list`, `leftover-ends`, `gate-leftovers`, `scratch-folders`, `held-daemon-guards`, `ready-setup-run`, `ready-setup-run-pty`, `held-stop`, `held-daemon`, `chain-handover-cut`, `daemon-stop-hangs`, `held-daemon-app`, `chain-command-real-signals`, `reader-rows`, `citations`: 202 passed.
- At `1c1802d49`: `process-list`, `heavy-run-memory`, `reader-rows`, `citations`, `file-sizes`, `tests-reading`: 57 passed. `node scripts/documents-check.mjs` exited 0, and `node apps/desktop/scripts/case-candidates.mjs --new 8dd512e1b` printed no line.
- `pnpm run typecheck` in `apps/desktop` at the sources of `1c1802d49`, but for the comment that opens `test/process-list.test.ts`.
- `ead1fe4b5` changes one comment of `daemon-chain-start.ts` after these runs. `citations` and `file-sizes` ran once more on it.

**Seen red.** The five cases that drive a caller through its own entry, S1's among them, were seen red against the sources of the frame's commit:

```
agentic red --timeout 2400 --from 8dd512e1b --tests "<scratch>/red-tests.sh -t #402 test/chain-command-gate-leftovers.test.ts test/chain-handover-cut.test.ts test/ready-setup-run-pty.test.ts test/held-daemon-guards.test.ts test/scratch-folders.test.ts" apps/desktop/src/daemon/daemon-children.ts apps/desktop/src/daemon/heavy-runs.ts apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/src/daemon/machine.ts apps/desktop/src/daemon/ready-setup-run.ts apps/desktop/src/daemon/daemon-chain-start.ts apps/desktop/src/main/held-daemon.ts
agentic red: red (exit 1 with the paths as 8dd512e1b holds them, exit 0 at HEAD 6d146881a; 0 of 7 paths did not stand at 8dd512e1b, and 0 files of HEAD's were taken out; 1486.5s)
```

`<scratch>` is the builder's scratch directory, and `red-tests.sh` starts the suite's launcher with its arguments. The case in `ready-setup-run-pty.test.ts` ended by a bound of 3 s in that run. It now waits for its shell and ends by its stop, and the first turn below broke its line in the log.

The other units were broken by hand at `1e8056aa8`, each break undone from a copy, since the spawn rules out `agentic mutate` over `daemon-children.ts`. Three turns ran only the cases that watch the breaks:

- Turn 1, nine breaks, 10 failed of 10 run: in `process-list.ts`, what a cut run printed is given, and the limit does not settle; in `daemon-children.ts`, a list that is not whole is an empty one; in `gate-leftovers.ts`, the words of the refusal, and the runs again after a signal; in `machine.ts`, a second place that names `/bin/ps`, and the reading's text; the line in the log of `daemon-chain-start.ts` and that of `ready-setup-run.ts`.
- Turn 2, three breaks, 4 failed of 5 run: in `process-list.ts`, the refusal thrown again, and SIGTERM at the limit; in `gate-leftovers.ts`, the words of a late run. The one that passed watched `watchMemory` under a refusal, which `heavy-run-memory.test.ts` holds over a failed reading, so it was removed.
- Turn 3, one break, 1 failed of 1 run: in `process-list.ts#wholeList`, the line of the run's own process.

Not broken: the bound of 64 MiB as a number, and the check on `error` in `watchMemory`, which stood before.

Cases that drive another program:

- `apps/desktop/test/chain-command-gate-leftovers.test.ts` "are not ended, and the record says that they were not read": the reads of the record and of the process left, at lines 113 and 114, stand on the end of the command in the sandbox, shown reached by the callback of `execFile` at line 110. That the process left runs stands on its first act, shown reached by the wait in the gate's own command line, `left-processes.ts#leaves`.
- `apps/desktop/test/chain-handover-cut.test.ts` "signals nothing and names the process in its log": the daemon's cut at line 464 stands on the build at work, shown reached by `buildWorks` at line 463; the reads at lines 470 and 471 stand on the chain's end, shown reached by the wait for `rested` at line 469.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell and settles at its stop": the stop at line 131 stands on the shell, its job and the job's child at work, shown reached by `numberIn` at lines 128 and 130; the reads at lines 133 and 134 stand on the run's end, shown reached by `await run` at line 132.
- `apps/desktop/test/process-list.test.ts` "ends at its limit with nothing of what it had printed": the read of the program's end stands on the system having ended it, shown reached by `until` at line 66. Its limit of 300 ms is the case's fact, and no assertion needs the stand-in to have started its work by then.
- none in `apps/desktop/test/process-list.test.ts` for its other cases, `apps/desktop/test/ps-stand-in.ts`, `apps/desktop/test/leftover-ends.test.ts`: each waits for the reading itself to settle; `apps/desktop/test/held-daemon-guards.test.ts`: a refused reading, with no signal sent; `apps/desktop/test/scratch-folders.test.ts`: a refused reading; `apps/desktop/test/gate-leftovers.test.ts`, `apps/desktop/test/heavy-run-memory.test.ts`: no process.
