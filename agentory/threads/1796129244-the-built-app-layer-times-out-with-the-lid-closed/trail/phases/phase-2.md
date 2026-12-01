# Phase 2: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

## What this phase found

**The frame held against the tree at `c72c8616`.** `git grep -n "appendSwitch\|powerSaveBlocker\|disable-renderer-backgrounding\|disable-background" c72c8616 -- apps/desktop/src` printed nothing, as G5 states. The setter of background throttling at each load stood in `createWindow` in `apps/desktop/src/main/main.ts`, as G4 states. `apps/desktop/src/main/background.ts` imported nothing of Electron. The `chosen` rows of `frame/plan.md` *Alternatives considered* that phase 2 meets were built as stated: the whole set at once, and the set given by `background.ts`. The phase met no gap of the frame.

**The set is given by two functions of `apps/desktop/src/main/background.ts`, and `main.ts` applies them at two moments.** `appendDrawingSwitches(background, commandLine)` appends the three switches. `main.ts` calls it at its top with `app.commandLine`, beside `setActivationPolicy`, before the app is ready. `blockSuspension(background, blocker)` starts `prevent-app-suspension` once and never stops it. `main.ts` calls it with `powerSaveBlocker` at the top of `app.whenReady()`. Each function holds the condition on the start in the background itself, so the case of a person's start (S3) fails where the condition is removed. The block starts when the app is ready, not at the process's first line. Chromium reads its switches before `ready`, so they must be appended then. Whether `powerSaveBlocker` can start a block before `ready` was neither read in Electron's documentation nor tried, so the build calls it where every Electron module works. Nothing of the app's page runs before `ready`, so S4's "from its start" holds for every frame the page draws. Judged against `frame/design.md` *Scope* item 2 and S4.

**On macOS, `prevent-app-suspension` holds the assertion `NoIdleSleepAssertion` named "Electron".** That is the form S7's read looks for, and it was seen during this phase's batch (below).

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- The row of `backgroundThrottling: false` in the window's creation options: not taken. The setter at each load stays (*Scope* item 3) and the page draws from its first load either way, so the option would add a second place that states the same switch.
- The row of the bound and the row of where phase 3's line is printed: not met by phase 2.

**The comments of *Scope* item 4 were rewritten in place.** The docstring of `startsInBackground` now says the start sets what is to keep its page drawing while the displays are off. The docstring of `showInBackground` now states the set beside #164's setter, in place of "such a page is hidden and draws no frame". The comment on the setter in `main.ts` states #164's reading of a page after a load, which still holds, and stays as *Scope* item 3 asks.

**The comments say what the set is for, not that the page draws.** At `f0c8f37e` three comments stated as a fact that the page keeps drawing with the displays off, and the docstring of `appendDrawingSwitches` said the page "drew no frame" with the lid closed. No run has shown either: S1's run has not been taken, and the issue's runs show timeouts, not the page's state. The read of the range found them, and `8ebdb638` rewrote them as the set's aim and as the timeouts the issue shows. It changed comments alone, so `node scripts/test-in-electron.mjs test/background.test.ts test/file-sizes.test.ts` (2 files and 28 cases passed) and `pnpm run typecheck` (exit 0) ran again at `8ebdb638`, and the built-app batch did not. The rule under `frame/design.md` `## Rule changes` and *Scope* item 2 state the same as the work's aim, and S1's run answers them.

**Seen red.** `node scripts/test-in-electron.mjs test/background.test.ts` in `apps/desktop`, run before `background.ts` changed, failed its 4 new cases with `appendDrawingSwitches is not a function` and `blockSuspension is not a function`. The other 15 cases passed. Each guard was then shown red by a mutation of its own (below).

**Mutation, at `f0c8f37e`.** Each run was one `agentic mutate` on `apps/desktop/src/main/background.ts` against `node scripts/test-in-electron.mjs test/background.test.ts`. Each verdict was `red`, and each run failed only the case named here. `git status --short` printed nothing after the runs.

- `"disable-backgrounding-occluded-windows", ` removed from the set: the case of S4 for the switches failed.
- `if (!background) return;` removed: the case of S3 for the switches failed.
- `if (background) ` removed before `blocker.start(`: the case of S3 for the block failed.
- The line `if (background) blocker.start("prevent-app-suspension");` removed: the case of S4 for the block failed.
- `"prevent-app-suspension"` replaced by `"prevent-display-sleep"` in the call: the case of S4 for the block failed.

**No case holds the two calls in `main.ts`.** A case of the layer `logic` cannot start Electron, and no built-app case reads the app's command line or its assertions. Removing either call leaves every case green. The probe below showed both are live in the built app at `f0c8f37e`, and S1's run reads the result. `gaps.md` *Not done* names this.

**A probe sampled `pmset -g assertions` during the built-app batch.** The probe was the script `test_tmp_assertions.sh` in the phase's scratch directory. Every 5 s it kept each assertion line whose process's command named this worktree. Between 23:05:29 and 23:07:12, it read 33 such lines from 19 processes. Each line was `NoIdleSleepAssertion named: "Electron"`, held by an app this worktree's batch started with `--remote-debugging-port`. The probe ended when the batch ended.

**Runs at `f0c8f37e`**, each from `apps/desktop`:

- `node apps/desktop/scripts/tests-reading.mjs` over the three changed paths, run from the repository's top, printed `background.test.ts`, `file-sizes.test.ts`, `launch.test.ts` and `memory.test.ts`. The last two are files of the layer `app` and ran in the batch. Their measurements, `pnpm run measure:launch` and `pnpm run measure:memory`, are not named by the *Verified by* cell and did not run. The launch measurement starts the app in the background, so its figures may move with the switches. The memory measurement starts a person's start (G6).
- `node scripts/test-in-electron.mjs test/background.test.ts test/file-sizes.test.ts`: 2 files and 28 cases passed. The phase adds no test file, so `layers.test.ts` and `suite-turn.test.ts` were not owed.
- `pnpm run typecheck` exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` (S2) exited 0: 24 files passed and 3 skipped, and 258 cases passed and 11 skipped. It started at 23:03:13 and waited for the machine's turn behind another worktree's run until vitest started at 23:05:17. The run took 119.5 s, and its longest file was `test/daemon-restart.test.ts` at 59.1 s. The lid was open and the display on.
- `pmset -g assertions` at 23:07:36, after the batch ended (S7), listed no assertion held by an Electron process. None of the 19 processes the probe read held one.

**The run on the real path for S1 was not taken.** It needs the lid closed and the display off, and the spawn gave it to the orchestrator as `frame/questions.md` Q1 states. `gaps.md` *Not verified* holds its row. Phase 3 is not built: Q3 stands on its default until S1's run answers it.

**The rule on `docs/architecture.md` and its Korean edition are not written into the policy documents in this phase.** They stand in `frame/design.md` `## Rule changes` for the settle, and their `check:` target, `apps/desktop/test/background.test.ts`, holds the cases of S3 and S4. Judged against `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* of the AgenticSeal plugin 0.45.0.

**This phase writes the work item's `changelog.md`.** Phase 2 is the last phase built while Q3 stands on its default. Where S1's run answers Q3 `no` and phase 3 is built, that phase updates the fragment.
