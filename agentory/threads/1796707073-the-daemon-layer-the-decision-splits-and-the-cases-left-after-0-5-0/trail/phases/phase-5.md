# Phase 5: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase started from `3e95a046`. The store was built in `bc7c9b16`, and three commits after it add cases: `c5ede005`, `aa663c15` and `aa0469ba`. No path under `apps/desktop/src` changed. The phase is part verified: its runs stopped at the measurement below, and the Status cell stays empty (*What is left* at the end).

**The shared builds cost little, and the store saves about 12.5 s of build time over a whole run (executed).** The orchestrator asked mid-spawn for this measurement before the store's code, with a stop where the saving is small. The message came after `bc7c9b16` was committed, so the order could not be kept: the code stands, and the measurement below is what the orchestrator decides on.
- Each build was timed once, alone, in a probe file under the guard of `daemon` (`test_tmp_build_times.test.ts`, run through the launcher at `aa0469ba` and removed). The 1-minute load before the builds was 2.63 to 2.68.
- The count of files is each test file at `aa0469ba` that names the build's key, directly or through `hand-git-cases.ts` and `merge-pull-request-cases.ts` (a probe that read the `sharedWorld` and `storedWorlds` calls of every test file). The saving is the build's time once for each file beyond the first.

| Build | Files | Build, ms | Saved in a whole run, ms |
|---|---|---|---|
| `chain-run.ts#stageWorld("cleared")` | 8 | 1,014 | 7,098 |
| `chain-run.ts#stageWorld("built")` | 15 | 110 | 1,540 |
| `chain-run.ts#stageWorld("gated")` | 3 | 603 | 1,206 |
| `daemon-run.ts#paneWorkWorld()` | 10 | 66 | 594 |
| `chain-command-run.ts#commandWorld()` | 9 | 54 | 432 |
| `chain-run.ts#standingWorld(["Other work"])` | 4 | 102 | 306 |
| `pr-check-cases.ts#clearedBuild()` | 4 | 102 | 306 |
| five keys of `daemon-run.ts#storedWorkItemsWorld`, two files each (`["Staged by hand"]` timed) | 2 | 57 | 285 |
| `daemon-run.ts#noBranchWorld()` | 5 | 64 | 256 |
| `chain-command-run.ts#commandWorld("true", null)` | 4 | 65 | 195 |
| `pr-check-cases.ts#reviewedBuild()` | 3 | 70 | 140 |
| `pr-check-cases.ts#rootedBuild()` | 5, `world-store.test.ts` among them | 32 | 128 |
| `pr-check-cases.ts#declaredBuild()` | 2 | 50 | 50 |
| Sum | - | - | about 12,540 |

The 12.5 s is build time summed over files. The files of a run before the built app run several at once (`scripts/layers.mjs#filesAtOnce`), so the run's wall time falls by a fraction of it. Phase 4 read one file's run alone standing about a third above another run of the same tree. A saving of 12.5 s of file time in a whole run sits inside that spread. By the orchestrator's measure this is a small saving. Building the store or taking it back is the orchestrator's decision.

**What the 1.42 of phase 4 was.** Phase 4's group of `daemon-hand-git.test.ts` read 14.80 s before its split and 20.96 s after, under loads of 12.72 against 19.20 and 16.78. At `3e95a046`, under loads of 2.73 and 2.54, the two files ran alone in 12.59 s and 1.85 s, a sum of 14.44 s, and together in 12.8 s. The two stored worlds the parts each build take 57 ms each. The 1.42 came from the load, not from a second build.

**The frame holds, and the phase was built to it (read).** H5, *Scope* item 9, A12 to A15 and the rows of *Alternatives considered* on the store were read against `apps/desktop/test/worlds.ts`, `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/vitest.config.mts` and the helpers G13 names, at `3e95a046`. G12's four producers are true at that commit.

**What was built.**
- `apps/desktop/test/world-store.ts`, new. A key is the module's path from `apps/desktop/test`, the build's name and its arguments as JSON, written `chain-run.ts#stageWorld("built")`. A key whose arguments JSON cannot write is refused, naming where the value stands. A world stands in the store under the SHA-256 of its key, in four files. The first asker links a claim holding its process id into place. It builds, writes the world's folder, then the read of the world as JSON or the build's error. Each file is written beside its place and renamed into it. Every other asker polls every 20 ms for the read or the error. It fails where the claim's process no longer runs.
- `apps/desktop/test/worlds.ts#sharedWorld`, the second form. It names the module, the build and its arguments, and checks in its `beforeAll` that the module exports that build under its name. Where `OWLERY_TEST_WORLDS` names no store it is `world(build)`.
- `apps/desktop/scripts/test-in-electron.mjs`: `worldStore`, the folder `worlds` in the run's own folder, named to vitest as `OWLERY_TEST_WORLDS`; `removeWorlds`, which removes the folder each `.base` file of the store names. `main` makes the store, and in its `finally` removes the worlds before its own folder.
- `apps/desktop/test/world-store.test.ts`, new, `process`: 14 cases.
- `scripts/suite-reads.mjs`: `world-store.test.ts` among the readers of the launcher, which the reach guard asked for.
- `apps/desktop/test/suite-environment.test.ts`: the environment's case names `OWLERY_TEST_WORLDS`.

**Choices left to the build (`frame/plan.md` *Alternatives considered*, the row on the shape of the second form).** The form is `sharedWorld(module, build, ...args)`. The build is passed as the function, so its arguments are typed, and the key takes the build's own name. The variable is `OWLERY_TEST_WORLDS`. The launcher reads the store through the `.base` files alone. Readers: the proofer, and each later author of a test file.

**Gaps of the frame, with what the build took.**
- *A module named wrongly.* H5 keys a build by its module, and nothing in the frame says what holds the module's name true. `sharedWorld`'s `beforeAll` imports the module and refuses a build it does not export under the build's name. Reader: the proofer.
- *A failure whose text is a path.* `removeFolder`'s error opens with a folder's path, so a `.failed` file can hold one. The launcher reads only files that end with `.base`, and a case holds that it leaves a folder a failure names. Reader: the proofer.
- *The builder's own value.* The builder gives the read as JSON wrote it back, so the file that built a world and every other file take the same value. Reader: the proofer.

**Departures from the frame.**
- G13's sample did not name `pr-check-cases.ts#bare`. `pr-check-records.test.ts` builds `world(bare)`, and `bare` is exported, so the call is a member of *Scope* item 9's class and took the form.
- A12's sentence "each `daemon` file takes its slot as a `pty` file does" is phase 1's, and this phase added no case for it.

**The class of *Scope* item 9 (executed).** `git grep -n -E '(^|[^A-Za-z_.])world\(' -- apps/desktop/test` at `3e95a046` listed 108 calls outside `worlds.ts` and its test. A probe read each line. 85 calls build one call of an exported build with arguments JSON writes, and took `sharedWorld`, in 52 files: 50 test files and the helpers `daemon-run.ts` and `merge-pull-request-cases.ts`. The probe asserted that each build was imported from the module its key names. `sharedWorld` checks the same at each run. These 23 calls build their file's own body and stay `world`:
- `accepted-inspectors.test.ts:27`
- `agenticseal-changes.test.ts:174`, the file's own `built`
- `chain-workflow.test.ts:491`
- `daemon-diffs.test.ts:35`
- `daemon-reads-build-commits.test.ts:36`
- `file-sizes-notice.test.ts:70`, `gate-course.test.ts:89`, `gate-reruns.test.ts:91` and `repository-gate.test.ts:72`, each the file's own `built`
- `inspector-repository.test.ts:165` and `:204`
- `pr-check-body-section.test.ts:28`
- `pr-check-hotfix.test.ts:57`, `:58`, `:59`, `:61`, `:62` and `:63`, each the file's own `onBranch`
- `pull-request-send-head.test.ts:30`
- `workflow-choice.test.ts:67`, `:118` and `:176`
- `workflow-repository.test.ts:176`

The comment above each rewritten call now reads "built once for a run and shared by its files (`worlds.ts#sharedWorld`)". The comments of `storedWorlds`' six callers say the same. The headers and docs of `worlds.ts`, `daemon-run.ts`, `chain-command-run.ts` and `chain-run.ts#standing` were rewritten too. `pr-check-body-section.test.ts` names both kinds of world.

**#1008's clears (*Scope* item 6, read).** The phase changed one call and its comment in each file. In none of them did it change a line of a case body or a line near a clear. The clears of `chain-*` files stand as phase 3 read them. `daemon-reads-branches.test.ts`, `daemon-work-items.test.ts` and `daemon-run.ts`'s clears are read where phase 6 reads those files.

**Seen red (contract rule 15, executed).**
- Before `world-store.ts` existed, `world-store.test.ts` failed at its import: "Cannot find module './world-store'".
- With the store and `sharedWorld` written and the launcher as at `3e95a046`, 7 cases passed and 5 failed, each for the launcher's missing part. The two cases of `sharedWorld` failed with "A world store is an absolute path the launcher names in OWLERY_TEST_WORLDS, and the store given is \"\"". The three launcher cases failed at "expected '.' to match /^owlery-suite-git-/u".
- The four cases added after `bc7c9b16` were seen red by the mutants below that remove their guards.

**Mutation runs (executed with `agentic mutate`, each file restored from its copy).**
- `test/world-store.ts`: 12 mutants, 11 red. The survivor was the refusal of a store that is no absolute path, and `aa663c15` adds its case. Its mutant, run again, read red. That mutant's run wrote a claim, a base and a read into `apps/desktop`, the folder a relative store names. They were removed by their literal paths, and `git status` printed nothing.
- `test/worlds.ts`: 3 mutants, 2 red. The survivor is the export check in `sharedWorld`'s `beforeAll`. A case cannot read its own group's `beforeAll` failing. `exportedBy` itself is held by its case, against a function of the same name that is not the export.
- `scripts/test-in-electron.mjs`: 6 mutants, 5 red. The survivor was the guard of a store that was never made, and `aa0469ba` adds its case. Its mutant, run again, read red.

**H4 (executed).** Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `3e95a046` before and at `aa0469ba` after. The load is `sysctl -n vm.loadavg`'s 1-minute figure read before each run, a figure only. Every run exited 0. `aa0469ba` differs from `bc7c9b16` by cases of `world-store.test.ts` alone.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `apps/desktop/test/chain-start.test.ts` | 2.08 | 35.13 | 6.73 | 35.08 | 1.00 |
| `apps/desktop/test/chain-start-stopped.test.ts` | 2.38 | 24.35 | 4.60 | 28.36 | 1.16 |
| `apps/desktop/test/chain-pull-request.test.ts` | 2.77 | 54.91 | 5.71 | 56.27 | 1.02 |
| `apps/desktop/test/chain-pane.test.ts` | 4.07 | 4.79 | 3.45 | 4.87 | 1.02 |
| `apps/desktop/test/chain-handover.test.ts` | 4.22 | 30.45 | 3.33 | 30.58 | 1.00 |
| `apps/desktop/test/chain-handover-pane.test.ts` | 3.88 | 10.29 | 2.97 | 10.32 | 1.00 |
| `apps/desktop/test/daemon.test.ts` | 3.51 | 6.30 | 2.75 | 6.32 | 1.00 |
| `apps/desktop/test/daemon-panes-alive.test.ts` | 3.23 | 4.52 | 2.47 | 4.62 | 1.02 |
| `apps/desktop/test/daemon-creation-ports.test.ts` | 3.13 | 0.94 | 2.51 | 0.86 | 0.92 |
| `apps/desktop/test/daemon-start-ports.test.ts` | 2.96 | 0.89 | 2.51 | 0.90 | 1.01 |
| `apps/desktop/test/daemon-machine.test.ts` | 2.96 | 4.75 | 2.51 | 4.67 | 0.98 |
| `apps/desktop/test/daemon-machine-panes.test.ts` | 2.88 | 1.70 | 2.63 | 1.74 | 1.02 |
| `apps/desktop/test/daemon-hand-git.test.ts` | 2.73 | 12.59 | 2.50 | 12.41 | 0.99 |
| `apps/desktop/test/daemon-hand-git-pane.test.ts` | 2.54 | 1.85 | 2.55 | 1.86 | 1.01 |
| `apps/desktop/test/daemon-merge-pull-request.test.ts` | 2.57 | 12.26 | 2.55 | 12.15 | 0.99 |
| `apps/desktop/test/daemon-merge-pull-request-pane.test.ts` | 2.65 | 1.98 | 2.51 | 2.06 | 1.04 |
| `apps/desktop/test/daemon-accounts.test.ts` | 2.60 | 4.27 | 2.51 | 4.20 | 0.98 |
| `apps/desktop/test/daemon-accounts-panes.test.ts` | 2.55 | 2.56 | 2.47 | 2.55 | 1.00 |
| `apps/desktop/test/daemon-made-accounts.test.ts` | 2.55 | 4.31 | 2.51 | 4.14 | 0.96 |
| `apps/desktop/test/daemon-archive.test.ts` | 2.59 | 4.63 | 2.71 | 4.91 | 1.06 |
| `apps/desktop/test/daemon-archive-panes.test.ts` | 2.46 | 2.53 | 2.57 | 2.50 | 0.99 |
| `apps/desktop/test/daemon-conversations.test.ts` | 2.34 | 2.65 | 2.52 | 2.71 | 1.02 |
| `apps/desktop/test/daemon-conversations-no-pane.test.ts` | 2.55 | 0.84 | 2.52 | 0.81 | 0.97 |
| `apps/desktop/test/daemon-creation.test.ts` | 2.55 | 7.26 | 2.72 | 7.48 | 1.03 |
| `apps/desktop/test/daemon-creation-issues.test.ts` | 2.40 | 7.54 | 2.66 | 7.38 | 0.98 |
| `apps/desktop/test/daemon-creation-panes.test.ts` | 2.37 | 1.90 | 2.65 | 1.95 | 1.02 |
| `apps/desktop/test/daemon-inbox.test.ts` | 2.26 | 3.42 | 2.65 | 3.46 | 1.01 |
| `apps/desktop/test/daemon-inbox-reads.test.ts` | 2.08 | 8.51 | 2.52 | 8.30 | 0.98 |
| `apps/desktop/test/daemon-machine-awake.test.ts` | 2.15 | 2.22 | 2.52 | 2.23 | 1.00 |
| `apps/desktop/test/daemon-machine-awake-panes.test.ts` | 2.06 | 3.20 | 2.52 | 3.18 | 0.99 |
| `apps/desktop/test/daemon-machine-queue.test.ts` | 2.13 | 5.33 | 2.71 | 5.37 | 1.01 |
| `apps/desktop/test/world-store.test.ts` (new) | - | - | - | 1.2 | - |
| Sum of the files with a time before | - | 268.88 | - | 274.24 | 1.02 |

`world-store.test.ts`'s time is that of its run at `bc7c9b16`, among nine files under a load of 2.65. A file run alone builds every world it names on both sides (G14), so these rows compare runs and not the store. `chain-start-stopped.test.ts` ran 4.0 s slower, under a load of 4.60 against 2.38. The phase did not change that file, and it names no shared world. The group rows below are what A11 reads.

Each group below is one run of its files together, `node scripts/test-in-electron.mjs test/<file> …` in `apps/desktop` under `/usr/bin/time -p`, at the same two commits. The wall time is the launcher's report's "in a run of", and the CPU is `user` plus `sys`. Every run exited 0, with the same count of cases on both sides.

| Group | Load before | Before, s | Load after | After, s | CPU before, s | CPU after, s |
|---|---|---|---|---|---|---|
| Phase 3: `chain-start`, `chain-start-stopped`, `chain-pull-request` and `chain-pane` | 2.20 | 59.6 | 2.74 | 60.1 | 129.92 | 131.22 |
| Phase 3: `chain-handover` and `chain-handover-pane` | 2.81 | 31.5 | 4.01 | 32.0 | 42.84 | 43.55 |
| Phase 4: `daemon` and `daemon-panes-alive` | 2.91 | 6.5 | 3.14 | 6.6 | 4.60 | 4.53 |
| Phase 4: `daemon-creation-ports` and `daemon-start-ports` | 3.15 | 1.2 | 2.89 | 1.2 | 3.37 | 3.30 |
| Phase 4: `daemon-machine` and `daemon-machine-panes` | 3.15 | 5.0 | 2.89 | 5.0 | 5.97 | 5.92 |
| Phase 4: `daemon-hand-git` and `daemon-hand-git-pane` | 3.30 | 12.8 | 2.74 | 12.7 | 9.38 | 9.31 |
| Phase 4: `daemon-merge-pull-request` and `daemon-merge-pull-request-pane` | 3.25 | 12.9 | 2.63 | 12.9 | 16.36 | 15.38 |
| Phase 4: `daemon-accounts`, `daemon-accounts-panes` and `daemon-made-accounts` | 3.12 | 4.4 | 2.38 | 4.4 | 4.85 | 4.81 |
| Phase 4: `daemon-archive` and `daemon-archive-panes` | 2.95 | 5.1 | 2.67 | 5.3 | 7.38 | 7.71 |
| Phase 4: `daemon-conversations` and `daemon-conversations-no-pane` | 2.88 | 3.0 | 2.49 | 2.9 | 3.67 | 3.64 |
| Phase 4: `daemon-creation`, `daemon-creation-issues` and `daemon-creation-panes` | 2.72 | 8.3 | 2.49 | 8.1 | 13.65 | 13.71 |
| Phase 4: `daemon-inbox` and `daemon-inbox-reads` | 2.67 | 8.3 | 2.63 | 8.4 | 5.31 | 5.46 |
| Phase 4: `daemon-machine-awake` and `daemon-machine-awake-panes` | 2.64 | 3.5 | 2.68 | 3.5 | 3.51 | 3.55 |
| Phase 4: `daemon-machine-queue` and `daemon-machine` | 2.59 | 5.4 | 2.70 | 5.5 | 6.50 | 6.72 |

Each file name stands for `apps/desktop/test/<name>.test.ts`. Six groups hold two files that name one shared world: the first two, `daemon`, `daemon-hand-git`, `daemon-merge-pull-request` and `daemon-creation`. Their CPU moved by at most 1.3 s either way, and the largest fall, 0.98 s in the `daemon-merge-pull-request` group, is about the 1,014 ms of the one `stageWorld("cleared")` build it saves. A13 asks that the hand-git group's CPU fall: it fell 0.07 s, against the 0.11 s of the two 57 ms builds the group shares. That fall is inside the spread of one tree's runs, so A13's run on the real path does not show the saving apart from noise.

**A12 on the real path (executed, at `aa0469ba`, under a load of 3.05).** A probe started the launcher over `daemon.test.ts` and `daemon-panes-alive.test.ts`, which share `daemon-run.ts#paneWorkWorld()`. Its store held one world. The probe sent `SIGTERM` 1.5 s after the first file's report, while the other file ran. The launcher exited 143. The world's folder and the run's own folder no longer stood. The same probe then started two launchers at once over the same two files. Each exited 0 with 18 cases passed, each store held one world of its own, and no world stood in both. After both ended, no world and neither run folder stood.

**Runs of the phase (executed).**
- `world-store.test.ts` passed whole at `aa0469ba`: 14 cases. Before it, with `worlds.test.ts`, `suite-environment.test.ts`, `daemon-hand-git.test.ts`, `daemon-hand-git-pane.test.ts`, `citations.test.ts`, `reach-guard.test.ts`, `file-sizes.test.ts` and `layers.test.ts`, at `bc7c9b16`'s tree: 84 cases passed once `citations.test.ts`'s one finding was met. That finding was a message the case quoted, `pr-check-cases.ts#own`, which the citation check read as a citation of a unit that does not exist; the case no longer quotes it.
- The 31 files of H4 and their 14 group runs, above, passed at `aa0469ba`. The 31 files include 12 that the phase changed.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `aa0469ba`, and `pnpm exec tsc --noEmit --noUnusedLocals` named no unused name in the files the phase changed.
- `node scripts/file-sizes-notice.mjs --grew 3e95a046` named no file.

**What is left (not run).** The runs stopped at the orchestrator's measurement, so the orchestrator can decide on the store before they are spent. Each is a row of `gaps.md`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 64 changed paths, without `scripts/suite-reads.mjs`, names 138 files: 6 of `logic`, 45 of `process`, 38 of `daemon`, 40 of `pty` and 9 of `app`. `scripts/suite-reads.mjs` alone names all 377, since every file loads the reach guard. The phase ran the files named above and not the rest.
- The slowed run, `OWLERY_TEST_SLOW=1`, of each file whose cases the phase changed. Those files are `world-store.test.ts` and `suite-environment.test.ts`, and each file whose `world` call changed.
