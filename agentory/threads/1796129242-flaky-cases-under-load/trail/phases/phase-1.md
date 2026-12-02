# Phase 1: 1796129242-flaky-cases-under-load

## What this phase found

**The frame holds against the tree at `04e31ab1`.** `apps/desktop/src/daemon/main.ts` sets the SIGTERM and SIGINT handlers before `writeDiscovery` and logs `listening on` after it (`frame/design.md` G2). `writeDiscovery` writes `daemon.json` through `apps/desktop/src/daemon/whole-file.ts#writeWholeFile`, which renames a partial file into place with `renameSync`, the call the preload of *Scope* item 2 wraps. The case of two starts stood where G1 names it. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A11, left to the build: the file's own helper, split in two.** `startDaemon` of the describe *the daemon's log of how a daemon ended* became `spawnDaemon(runDir, env)`, which starts the built daemon with `env` over the case's environment and returns the child process, and `startDaemon(runDir)`, which calls it and waits for `daemon.json` as before. The new case cannot use `startDaemon`: its daemon stops and removes `daemon.json` as soon as the file lands, so a wait for the file naming the daemon could miss it. The case also needs the exit code and the signal, which only the child process gives. Both helpers are functions of the describe, which no other file can call.

**A12, left to the build: the file's `eventually`, at its default bound of 15 s.** The wait fails with `the second daemon's \`listening on\` line never came`. In the runs below the whole case, both starts and the wait, took 4.2 s at most, in the run whose load ended at 201.6.

**The case of two starts now names both daemons.** It waits until the log holds the line of the second daemon's process id, then asserts that the `listening on` lines name the two process ids its starts gave, in place of counting two lines. This is a stronger form of the count the frame names in *Scope* item 1, and it is the same claim: two daemons listened.

**The new case also asserts that the daemon removed its `daemon.json`.** A daemon whose handler ran removes the file in `stop`, and one that the signal's default action ended leaves it, so the assertion reads the same difference as the exit code and the stop line.

**Seen red, case by case** (contract rule 15):

- *Scope* item 1. Probe preload `test_tmp_hold_listening.cjs` in the scratch directory, passed through `NODE_OPTIONS`, holds each `listening on` line 800 ms. With it, the old read at `04e31ab1` failed: `expected [] to have a length of 2 but got +0`, at `test/daemon-restart.test.ts:389`, after 368 ms. With the same preload, the new wait passed in 1317 ms. Both runs: `OWLERY_BACKGROUND=1 NODE_OPTIONS="--require <probe>" node scripts/test-in-electron.mjs test/daemon-restart.test.ts -t "holds no such line"` from `apps/desktop`. The probe is not committed.
- *Scope* item 2. `agentic mutate apps/desktop/src/daemon/main.ts` moved the two `process.on` lines after `writeDiscovery`, with `--tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts -t "SIGTERM reached"'`. The baseline passed. The verdict was `red: the cases failed against the mutation (exit 1)`, failing at the exit assertion with `expected { code: null, signal: 'SIGTERM' } to deeply equal { code: +0, signal: null }`. The global setup builds `dist/` from the mutated source for each run, so the mutant reached the built daemon. This red also shows that the preload reaches the write (`frame/plan.md` A3).
- The preload's signal. `agentic mutate apps/desktop/test/fixtures/signal-at-discovery.cjs` replaced `process.kill(process.pid, "SIGTERM");` with `;`, under the same tests. The verdict was `red`, with `Error: the daemon's exit never came`. A preload that signals nothing does not pass the case.

`agentic mutate` restored each file from its own copy, and `git status` was clean after each run.

**Runs of the file on the real path (S1, S2)**, all from `apps/desktop`, each a whole-file run after the launcher took the machine's turn:

| Run | Command | Load (1 min) | Result |
|---|---|---|---|
| alone | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts` | not read | 12 of 12 passed, 53.9 s |
| beside 20 busy processes | the same, with 20 `yes > /dev/null` started once vitest printed `RUN` and stopped by their process ids after it ended | 9.5 at the start, 28.7 after 20 s, 52.4 at the end | 12 of 12 passed, 86.1 s; the case of two starts 1438 ms, the new case 441 ms |
| beside 80 busy processes | the same, with 80 | 41.1 at the start, 82.4 after 20 s, 201.6 at the end | the case of two starts passed in 4180 ms and the new case in 2715 ms; 11 of 12 passed, 186.0 s |

The run beside 80 processes exceeded the load of 127 that G1 failed at, as #563's second item asks. The case that failed in that run is one this phase did not change: *sends, from a second daemon started on the same run folder, the inspection of a cleared work item and of a lapsed one …*, in the describe *the inspection after a restart of the daemon*. Its wait at `test/daemon-restart.test.ts:433` of `f931c45d`, for the first work item's chain to rest with four stages, timed out after 26 s. The state the wait printed is cut before the first work item's chain, and shows that work item's inspection `cleared` and its verdict recorded, and the second work item's inspection `null`. The output stands in the scratch directory as `phase-1/load-run-2.txt`. `docs/roadmap.md` *Releases and the tracker* gives a case that fails under load an issue that finds its cause. The phase files no issue (contract rule 6), so the hand-back names it for the orchestrator.

**The class of *Scope* item 1 held this case alone at `f931c45d`.** `git grep -n 'listening on' -- apps docs scripts` prints `apps/desktop/src/daemon/main.ts:124` and the changed case's lines. `git grep -n 'daemon\.log' -- apps/desktop/test apps/desktop/src` prints, in the cases, `logLines` of `daemon-restart.test.ts` and the reads of `daemon-client.test.ts`. `logLines` is read after the process ended (the stop-line cases and the new case), for the `ended without stopping` line written before `daemon.json`, and in the case of two starts after its new wait. `daemon-client.test.ts` reads the log of a daemon that did not start.

**The paths the phase changed, and the files that read them.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/daemon-restart.test.ts apps/desktop/test/fixtures/signal-at-discovery.cjs` printed `apps/desktop/test/daemon-restart.test.ts` and `apps/desktop/test/file-sizes.test.ts`. The size case is of the layer `logic`, which the suite `pnpm --filter @owlery/desktop run test:unit` runs. The phase's *Verified by* cell names no command for it, so it ran as `node scripts/test-in-electron.mjs test/file-sizes.test.ts` from `apps/desktop`: 9 of 9 passed. `daemon-restart.test.ts` holds 517 lines. `pnpm run typecheck` in `apps/desktop` exited 0.

**The worktree's install left Electron without its binary.** `pnpm install --frozen-lockfile` at the worktree's top exited 0, and `apps/desktop/node_modules/electron` held no `dist/` and no `path.txt`, the binary the launcher starts. The phase did not run the launcher without them. `node install.js` in that package fetched the binary. No file of the tree changed.
