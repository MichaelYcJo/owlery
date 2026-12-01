# Phase 3: 1796129241-a-load-flake-reruns-the-whole-broad-gate

## What this phase found

**The frame holds for this phase, but for the drawing of the run on the real path.** *Scope* items 3 and 5, H2, and S1 to S6 and S10 hold as the frame states them against the tree at `e3145a69`. `scripts/gate.mjs` held G1's reading of the work item and of the change. `scripts/suite-reads.mjs` mapped `scripts/gate.mjs` to `apps/desktop/test/repository-gate.test.ts` alone (G8). H1 and H3 stood as phases 1 and 2 left them. `origin/release/v0.3.2` held no commit HEAD lacked when the phase began (executed: `git log --oneline HEAD..origin/release/v0.3.2` printed nothing). *Scope* item 5 is the frame's `## Rule changes`, which the settle writes. Its `check:` lines name `apps/desktop/test/gate-reruns.test.ts`, which this phase adds, beside the two files the tree already held.

The run on the real path in row 3 of `frame/plan.md` *Phases* cannot be built as drawn. The row has this work's change stand on top of a commit that cuts the test folder. That change holds `apps/desktop/vitest.config.mts` and `apps/desktop/scripts/test-failures.mjs` (phase 1), which are harness paths. So the gate would end at S3's harness line before any file ran alone, as `frame/plan.md` *Operational impact* says of this work's own gate. The run took the cut commit on top of this work instead, and made it the clone's `origin/release/v0.3.2`. Below, *The runs on the real path* gives the commands.

**The units are a module of the reruns and three changes to the gate (`frame/plan.md`, the row that leaves the units of `scripts/gate-reruns.mjs` and how `scripts/gate.mjs` calls the step to the build).**
- `gate-reruns.mjs#reruns` judges a failed whole run and gives the gate's exit code. `gate.mjs#suite` passes it the gate's own readers of git as functions: `nearestBase`, `changedPaths` and `workItemOfBranch`. So the module reads the change exactly as the gate decides the suite, and the two files do not import each other.
- `gate-reruns.mjs#children` runs each command of the gate, the whole run among them.
- `gate.mjs#changedPaths` takes git pathspecs, so git itself reads the `install` entry's `:(glob)` spelling.
- `gate.mjs#workItemOfBranch` is the routing search `newestRun` held before, cut out so the note can find the work item.

Judged against G1, `docs/architecture.md` *Overall layout*, and the plugin's `skills/core/SKILL.md` *The first value*: a script reads what a real parser returns.

**The gate's commands now run asynchronously, so that S10 holds.** A command run with `spawnSync` blocks the event loop. A `SIGTERM` the daemon sends to the gate's process group (`apps/desktop/src/daemon/gate.ts#startGate`, read) would then end the gate by the signal's default action, and no `finally` would remove the record's folder. `children` keeps an interrupt, a `SIGTERM` or a `SIGHUP`. It sends the last two on to the command that runs, and throws `Ended` once that command has ended. The gate then removes the folder and ends by the same signal. An interrupt is not sent on, since the terminal sends it to the whole group, as the launcher does (`apps/desktop/scripts/test-in-electron.mjs#runVitest`). The frame gives S10 to the proofer's reading. The phase pins it with a case.

**Gaps of the frame, each filled with the reading that keeps the whole run's code, which the inspector and the proofer read in this record.** In each, the gate says why in one line and passes over no file. Each holds `docs/architecture.md` *Code runs the order, the orchestrator judges*: a run counts only where Owlery's code read it exactly.
- `agentory/config.json` names no list under the `install` entry of `Check inputs`, or cannot be read. The gate then cannot tell whether the change holds a harness path. A case pins it.
- The record names a file outside `apps/desktop/`. The gate runs a file alone only through the app's `test` script, so it has no run for such a file. A case pins it.
- The notes cannot be written. A file the gate passes over must be named where the inspector reads it (H2). A case pins it.
- The listing of the test files that read the change under `apps/desktop/test/` throws.
- A file's run alone cannot start.

No case pins the last two, since no stand-in of the case's repository makes the real listing throw or `pnpm` fail to start. `gaps.md` names both.

**The gate checks every failing file against the change before any runs alone, and names each file the change reaches.** A15 runs no file whose verdict cannot change, and one such file fails the gate whatever the others do. The listing starts vitest once, over every changed path under `apps/desktop/test/`. The line names those paths, since the listing does not say which of them a file reads.

**`scripts/gate-reruns.mjs` loads the listing only when it asks for it.** The listing loads vitest. The job `changes` of `.github/workflows/check.yml` runs `node scripts/gate.mjs --decide` before any `pnpm install` (read: lines 43 to 51). A static import would fail that job at its first line.

**`scripts/suite-reads.mjs` names three new readers.** It names `apps/desktop/test/gate-reruns.test.ts` among the readers of `scripts/gate.mjs`, which it runs by its path. It names it and `apps/desktop/test/repository-gate.test.ts` for `scripts/gate-reruns.mjs` (*Scope* item 3). It also names `apps/desktop/test/gate-reruns.test.ts` among the readers of `apps/desktop/scripts/tests-reading.mjs`, which that file reaches only through the gate, as G8 reads for `scripts/gate-reruns.mjs`. That last row is a choice the frame names nowhere, and no program breaks on it.

**The choices the frame leaves to the build, as built.**
- The note: `The gate passed over <file> at <12 hex>: it failed in the whole run on "<case>", ... and passed alone; the 1-minute load was <x.xx> when the whole run started and <y.yy> when its own run started.` A file that failed outside a case says `outside any case`. Each case name is written as JSON, so a line end in a name cannot open a new line. The lines of S2 to S5 are pinned in `apps/desktop/test/gate-reruns.test.ts`.
- The heading where no `trail/gate.md` stands is `# Broad gate: <work item>`, the daemon's (`apps/desktop/src/daemon/inspection-records.ts#gateText`).
- A file runs alone through `pnpm --filter @owlery/desktop run test <path from apps/desktop>`.
- The failing files run alone in the record's order, sorted by path.
- The note lines are printed only once every file has passed alone. A line written before a later file failed would name a pass the gate did not give.

**`scripts/gate.mjs` now runs the suite with `children` and gives it `OWLERY_TEST_FAILURES`, naming a file of a folder made for that run under the system's folder of temporary files.** The folder is removed in a `finally`. The gate passes the reruns `process.env` unchanged. The reporter takes the variable out of the environment it is given (phase 1). The gate gives it only to the whole run.

**The header of `scripts/gate.mjs` was rewritten in place.** It had said the gate exits with the suite's code. It now says that the gate exits 0 where the suite passed, and otherwise as the reruns decide. The docstring of `newestRun` cited `chain.ts#standingOf`, which now stands in `apps/desktop/src/daemon/chain/standing.ts`, so this phase cites it there. Four other comments still cite `chain.ts#standingOf`: `apps/desktop/src/daemon/build-stages.ts` (two), `inspection-state.ts` and `plan-record.ts`. This phase does not change them.

**Each new case was seen red against the gate at `e3145a69` (executed).** The test file and the new rows of `scripts/suite-reads.mjs` were written first. In `apps/desktop`, `node scripts/test-in-electron.mjs test/gate-reruns.test.ts` exited 1, with 8 of 8 cases failing. Each failed because there was no rerun step. A passing rerun read 3 for 0. S2's call list lacked the rerun. S3, S4 and S5 printed nothing after the suite's line. S10's gate exited 3 with no signal.

The three changed cases of `apps/desktop/test/repository-gate.test.ts` now read one more line, `The whole run left no record of its failures, ...`. That is S4 for the stand-in, which writes no record. They passed only after the code: with the code and the cases, `node scripts/test-in-electron.mjs test/gate-reruns.test.ts test/repository-gate.test.ts` passed 27 cases.

**The case for the absent `install` entry and the notes that cannot be written was added after the range was first read (`19d1b011`).** It passed against the code. Each guard was then removed by `agentic mutate` over the committed file, each mutant run alone with `'--testNamePattern=names no install entry'` in `apps/desktop`. With the entry's refusal replaced by the harness without it, the case failed on `expected [ +0, …(2) ] to deeply equal [ 3, …(2) ]`: the file ran alone and the gate passed. With the line of the notes' refusal left out, it failed on the printed lines, which no longer held that line.

**Each unit that adds behaviour was mutated by `agentic mutate`, after a commit (executed).** In `apps/desktop`, `scripts/gate-reruns.mjs` ran as one batch of 18 mutants at `4d8178f7`, with `node scripts/test-in-electron.mjs test/gate-reruns.test.ts`. All 18 went red:

| Mutant of `scripts/gate-reruns.mjs` |
|---|
| a `SIGTERM` is not sent on to the command (the case's gate waited 30 s and was killed at 20 s by `SIGKILL`) |
| `Ended` is not thrown once the command has ended |
| a record of another shape is read as one |
| an interrupted run runs files alone |
| a run with up to 9 unhandled errors runs files alone |
| a record that names no file runs nothing and passes |
| a file outside the app runs alone |
| the `install` entry is left out of the harness |
| no base is not read as none |
| the harness is read with a pathspec that selects nothing |
| a failing file the change holds is not held |
| a failing file that reads a changed helper is not held |
| a file that fails again alone does not stop the reruns |
| the notes are not written to `OWLERY_GATE_NOTES` |
| a new `trail/gate.md` has no heading |
| the note is appended with no blank line above it |
| a file that failed outside a case is named with no case |
| no file is checked for standing outside the app |

`scripts/gate.mjs` ran as one batch of 7 mutants at `28b43e68`, with `node scripts/test-in-electron.mjs test/gate-reruns.test.ts test/repository-gate.test.ts`. 6 went red: the suite is given no record's path, the folder is not removed, a failing suite is read as a pass, `Ended` exits 0 in place of the signal, the working half of `changedPaths` drops its pathspecs, and no work item is found. The 7th survived: the committed half of `changedPaths` without its pathspecs. The configuration's case committed only the harness path, so the result did not change. `3e560cbe` commits the code's change with it. The same mutant then went red alone, at `3e560cbe`, with `'--testNamePattern=the change holds the failing file'`. Its failing line named `apps/desktop/src/x.ts` as a harness path.

No case pins which load the note writes for each run. Both are two-decimal numbers no case can set. `gaps.md` names this.

**The leavings of the mutants, removed (executed).** Two mutants ended a gate before its `finally`. The wiring batch's mutant that skips the removal ran between 23:29:28 and 23:29:48. The reruns batch's first mutant made a case kill its gate with `SIGKILL` at 23:25:42. Together they left 37 folders `owlery-gate-failures-*` in the system's folder of temporary files. Each was born inside one of those two windows. The one at 23:25:42 held S10's record. All 37 were removed by their literal paths, and none stood after. No folder of that name was born during the phase's set run or the three runs on the real path, all with the unmutated code.

**The phase's set and the typecheck passed (executed).** The listing ran from the repository's top at `3e560cbe`: `node apps/desktop/scripts/tests-reading.mjs` over the five paths of `git diff --name-only e3145a69 HEAD`. It printed 15 test files. `test/gate-reruns.test.ts`, `test/repository-gate.test.ts`, `test/tests-reading.test.ts` and the tree-wide `test/file-sizes.test.ts` were among them. In `apps/desktop`, `node scripts/test-in-electron.mjs` over those 15 files exited 0, with 156 cases passed. It waited for the machine's turn behind two other worktrees' runs first. `pnpm run typecheck` exited 0. Every file of the set belongs to the unit suite. The phase changes no path of the `test:app` or `screenshots` entry of `Check inputs`. `19d1b011` changed `apps/desktop/test/gate-reruns.test.ts` alone, so at that commit only that file ran again: `node scripts/test-in-electron.mjs test/gate-reruns.test.ts` passed 9 cases, and `pnpm run typecheck` exited 0.

**The runs on the real path, for the issue's *Done when* items (executed).** The scratch clone was made with `git clone --no-local` of this worktree at `4d8178f7`. Its scripts differ from those at `3e560cbe` only in the two comments of the header of `scripts/gate.mjs` that `90fc6050` rewrote. Its `node_modules` and `apps/desktop/node_modules` were links to the worktree's, excluded in the clone's `.git/info/exclude`. One commit, `c782069c`, cut `apps/desktop/test/` to four files: `pane-kinds.test.ts` (`logic`), the guards `process-guard.ts` and `pty-guard.ts` that `vitest.config.mts` loads, and the probe `test_tmp_probe.test.ts`. The probe fails on its first run and passes on its second, by a marker under the scratch folder, or fails on every run where the marker's mode file reads `always`. That commit was made the clone's `origin/release/v0.3.2`, and `origin/main` was deleted. Each run was `node scripts/gate.mjs` at the clone's top, on the branch `fix/535-a-load-flake-reruns-the-whole-broad-gate`, whose routing the clone holds.
1. The change was empty, so the suite ran. The whole run failed on `the probe > fails once`, and `pane-kinds.test.ts` passed. The gate printed `apps/desktop/test/test_tmp_probe.test.ts passed alone.` and exited 0. It made the work item's `trail/gate.md` in the clone: `# Broad gate: 1796129241-a-load-flake-reruns-the-whole-broad-gate`, a blank line, then `The gate passed over apps/desktop/test/test_tmp_probe.test.ts at c782069c6f71: it failed in the whole run on "the probe > fails once" and passed alone; the 1-minute load was 11.38 when the whole run started and 13.26 when its own run started.` This is *Done when* 1, and 3, since the step is the same for any case.
2. Run 1's record now left the change at documents alone, so the gate ran no suite. The clone's working tree then also changed `apps/desktop/src/daemon/pane-kinds.ts`, as a work's product change would. With the mode `always`, the gate exited 1: `apps/desktop/test/test_tmp_probe.test.ts failed again alone, so the gate fails with the whole run's code, 1.` The record's checksum was unchanged.
3. The probe's file was also changed. The gate exited 1 with no run alone: `apps/desktop/test/test_tmp_probe.test.ts failed in the whole run, and the change since origin/release/v0.3.2 holds it, so the gate fails with the whole run's code, 1.` This is *Done when* 2.

The clone and the probe stay under the scratch folder. The worktree holds no probe. No run can make a case of G10 fail on demand, so the issue's *Done when* 3 for those cases is the orchestrator's broad gates after the merge, as row 3 states.

## A run on the real path that answers the gaps row on *Done when* 3

This run answers the row of `gaps.md` *Not verified* on the issue's *Done when* 3 for the cases G10 names. Run 1 above ran a `logic` probe alone, and that run takes no turn of the machine. This run repeats run 1 with a probe of the layer `pty` and a probe of the layer `app`, so the gate's run alone goes through the launcher's turn. It was taken before the inspection, at the orchestrator's request.

**The read before the run: the whole run lets the turn go before the run alone asks for it (read).**
- The launcher takes the turn before vitest starts. It lets the turn go after vitest's process has exited, and then exits itself: `apps/desktop/scripts/test-in-electron.mjs#main` calls `suiteTurn`, awaits `runVitest`, then calls `release()` and `process.exit`. The system also frees the port when the launcher's process ends (`apps/desktop/scripts/suite-turn.mjs`, the header).
- The gate's `run` resolves on the `exit` of `pnpm -r run check` (`scripts/gate-reruns.mjs#children`). pnpm exits only after the script it runs, and so the launcher, has exited. `reruns` starts a file's run alone only after that.
- The run alone gets the gate's `process.env`. That environment holds no `OWLERY_TEST_TURN`, since the gate itself runs under no launcher. So the launcher of the run alone asks for the turn itself (`suite-turn.mjs#suiteTurn`).

**The setup (executed).**
- The clone was made under the crafter's scratch, at `<scratchpad>/1796129241-a-load-flake-reruns-the-whole-broad-gate/phase-3-2/clone`. The command was `git clone --no-local /Users/yc/Documents/GitHub/owlery-wt-535 <clone>`, then `git -C <clone> checkout -B fix/535-a-load-flake-reruns-the-whole-broad-gate 342602fd`.
- Its `node_modules` and `apps/desktop/node_modules` are links to the worktree's. Both are excluded in the clone's `.git/info/exclude`.
- One commit on top of `342602fd`, `869da4e7`, removed 260 files and cut `apps/desktop/test/` to seven:
  - `pane-kinds.test.ts`, of the layer `logic`;
  - the guards `process-guard.ts` and `pty-guard.ts`;
  - `app-build.ts`, the `globalSetup` of the project `app`, and `built-app.ts`, which it imports;
  - the two probes, `test_tmp_pty.test.ts`, whose first line is `// layer: pty`, and `test_tmp_app.test.ts`, whose first line is `// layer: app`.
- `apps/desktop/scripts/layers.mjs#filesByLayer` reads each file's layer from its first line. `apps/desktop/vitest.config.mts#projectsOf` then runs each probe in the project of that layer.
- Each probe fails on its first run and passes on its second, by a marker of its own under the scratch, `marker-pty` or `marker-app`. On each run it also connects to `127.0.0.1:27474` (`suite-turn.mjs#TURN_PORT`). It appends the line that the holder of the turn writes there to `turn.log` under the scratch.
- `refs/remotes/origin/release/v0.3.2` was set to `869da4e7`, and `refs/remotes/origin/main` was deleted.

**The run (executed).** The command was `node scripts/gate.mjs` at the clone's top, on the branch `fix/535-a-load-flake-reruns-the-whole-broad-gate`. It started at 01:47:10 and exited 0, read as the exit code of the gate's own process.
- `The change since origin/release/v0.3.2 at 869da4e72af3 is empty, so the suite runs: pnpm -r run check.`
- The whole run failed on both probes, and `pane-kinds.test.ts` passed: `FAIL  |pty| test/test_tmp_pty.test.ts > the pty probe > fails once` and `FAIL  |app| test/test_tmp_app.test.ts > the app probe > fails once`.
- The gate ran each probe alone and printed `apps/desktop/test/test_tmp_app.test.ts passed alone.` and `apps/desktop/test/test_tmp_pty.test.ts passed alone.`
- It wrote the clone's `agentory/threads/1796129241-a-load-flake-reruns-the-whole-broad-gate/trail/gate.md`. That file holds the heading `# Broad gate: 1796129241-a-load-flake-reruns-the-whole-broad-gate`, a blank line, and these two lines:
  - `The gate passed over apps/desktop/test/test_tmp_app.test.ts at 869da4e72af3: it failed in the whole run on "the app probe > fails once" and passed alone; the 1-minute load was 8.35 when the whole run ended and 7.92 when its own run ended.`
  - `The gate passed over apps/desktop/test/test_tmp_pty.test.ts at 869da4e72af3: it failed in the whole run on "the pty probe > fails once" and passed alone; the 1-minute load was 8.35 when the whole run ended and 7.92 when its own run ended.`
- Both notes give 7.92 as the load of the file's own run. The two readings were about 1.3 s apart, and the system updates its 1-minute load every 5 s.

**Each run of the launcher held the turn while the probes ran (executed).** `turn.log` holds four lines. Each gives the holder's `pid` and `words` as the holder wrote them on the turn's port, and every line names the clone's `apps/desktop` as the holder's `folder`:
- the whole run: `pty probe, run 1`, holder `"pid":98155`, `"words":[]`; `app probe, run 1`, the same holder;
- the run alone of the app probe: `app probe, run 2`, holder `"pid":98397`, `"words":["test/test_tmp_app.test.ts"]`;
- the run alone of the pty probe: `pty probe, run 2`, holder `"pid":98458`, `"words":["test/test_tmp_pty.test.ts"]`.

So each run alone took the turn in its own launcher, a process other than the whole run's. The gate's output holds no line `waits for the machine` and no line `starts without the machine's turn`. So no run asked for the turn while another held it, and the run alone did not wait for the whole run. The project `app` built the clone's `dist/`, which git ignores, through its `globalSetup`. The files of `dist/` stand at 01:47:19, when the app probe's run alone started, so that run built it again. After the run, no process of the three holders stood (`ps -p 98155,98397,98458` exited 1), and no folder `owlery-gate-failures-*` stood in the system's folder of temporary files.

**What this run does not show.** Neither probe starts a terminal or the built app, and neither fails under load. Each fails on demand, from its marker. The gate's step reads the record of the whole run's failures and the file's layer, and not why the file failed. So the step that G10's cases take is the step this run took, where such a case fails in the whole run and passes alone. The clone, the probes, the markers and `turn.log` stay under the scratch. The worktree holds no probe.
