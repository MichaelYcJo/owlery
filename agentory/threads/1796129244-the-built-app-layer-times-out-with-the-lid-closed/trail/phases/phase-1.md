# Phase 1: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

## What this phase found

**The frame held against the tree at `81e6dbf8`, with one gap and one difference in the *Verified by* cell.** `apps/desktop/test/built-app.ts` held the wait of G7 (`BuiltApp.until`, whose failure named what never came and a missed press, and nothing of the page). No file named `page-drawing` stood. H1 and the `chosen` row of the module in `frame/plan.md` *Alternatives considered* were built as stated.

**A gap of the frame: the rule's waits are more than the harness's one.** *Scope* item 1 names the harness's wait in `apps/desktop/test/built-app.ts`. The rule the design adds to `docs/testing.md` *Waits* covers every wait of a built-app case on what the window shows. The class was listed by `git grep -n "deadline) throw\|>= deadline)" -- 'apps/desktop/test/*.ts'`, which prints each bounded wait of the test tree that throws or returns at its bound. That list is a sample, since a wait written another way would not print. Three of its lines wait on what the page shows and throw:

- `BuiltApp.until` in `apps/desktop/test/built-app.ts`;
- `comeOnto` in `apps/desktop/test/terminal-pane.ts`, the pointer's wait for a link in `terminal-basics.test.ts` and `pane-links.test.ts`;
- `untilReady` in `apps/desktop/test/launch.ts`, the launch measurement's wait for the status line.

Without the other two, the rule would be false at the settle, so the build adds the same words to their failures. The other lines of that list stay as they are. Most wait on the daemon or a process, not on the page. The rest return at the bound, and then the case's own `expect` fails: `find-bar.test.ts`, `pane-menu.test.ts` and `theme-controls.test.ts`. `terminal-basics.test.ts:509` waits on the main process. Judged against `docs/testing.md` *Waits* and the rule of `frame/design.md` `## Rule changes`. The proofer and the framer read the result: whether *Scope* item 1 is to name the two other waits.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- The row of the bound: `FRAME_MS` is 1,000 ms. The harness's process keeps it. The reading asks the page for one `requestAnimationFrame` and notes the frame on `window.__pageDrawing`. The harness then reads that note every 50 ms until the bound, so a page whose timers run late is still read within the bound. A page that draws answered within the 300 ms case's run: the whole case took 324 ms in the first green run. A failed wait gains at most one second. Judged against H1, which fixes the two facts and their place and leaves the bound's value.
- The row of `backgroundThrottling` in the creation options, and the row of where phase 3's line is printed: neither is met by phase 1.

**Where the page cannot be read, the words are empty.** That covers a call that throws and a visibility state that is not a string. It follows H1, and it is the rule that `missedPress` already follows.

**The built-app case reads the page's visibility state rather than "visible".** The case of S5 first asserted "the page was visible". With the lid closed, phase 2's run on the real path (S1) runs every built-app file. There the page may answer `hidden` while it draws, as #164 read for a page while the displays sleep (G4). The case would then fail S1 for a reason that is not this work's. Commit `97920139` therefore has the case read `document.visibilityState` after the wait and expect the words to name that state and "drew a frame". With the display on, that state is `visible`, so S5 is still what the case checks in each run of this phase. "Drew a frame" holds in both states, because a page that draws nothing fails every wait of the layer. Judged against `frame/design.md` S1 and S5. This does not depart from the frame: S5 is still checked as stated with the display on.

**The rule on `docs/testing.md` and its Korean edition are not written into the policy documents in this phase.** The work item's subject is the code, so its rules stand in `frame/design.md` `## Rule changes`, and the settle writes them. Each rule's `check:` target, `apps/desktop/test/page-drawing.test.ts`, now exists. Judged against `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* of the AgenticSeal plugin 0.45.0.

**The *Verified by* cell names one file of the layers before the built app, and the set held more.** At `55f81fd4`, `node apps/desktop/scripts/tests-reading.mjs` over the six changed paths printed 31 test files. Of those, 7 belong to the first three layers: `built-app`, `chain-gate`, `daemon-client`, `daemon-panes-claude`, `file-sizes`, `gate` and `page-drawing`, each `.test.ts`. The other 24 are built-app files. The phase also ran `layers.test.ts` and `suite-turn.test.ts`, which read the files of the folder `test`, because the phase adds two test files there. All nine ran under the command the cell names for `page-drawing.test.ts`.

**Seen red.**

- `node scripts/test-in-electron.mjs test/page-drawing.test.ts` failed before the module existed: `Cannot find module './page-drawing'`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-drawing-app.test.ts` failed against the harness as it stood at `81e6dbf8`. It received `"the window never showed a state that never holds"`, with no drawing words.
- Each guard was then shown red by a mutation of its own (below).

**Mutation, after the build commits.** Each run was one `agentic mutate`, and each verdict was `red`. Each run's baseline passed first, and `git status --short` printed nothing after it.

- Against `node scripts/test-in-electron.mjs test/page-drawing.test.ts`, at `55f81fd4`, 7 runs on `apps/desktop/test/page-drawing.ts`:
  - The frame's arm fixed to `"a frame"`: the case of S6 failed, and so did the case of `pageDrawing`.
  - The unread arm (`drawing === undefined`) removed: "says nothing where the page could not be read" failed.
  - The check that the visibility state is a string removed: "reads nothing where the page cannot be read, or answers no visibility state" failed.
  - The bound's return removed: the two cases that read no frame timed out at 5 s.
  - The `catch` made to throw: the unread case failed.
  - A frame read as `framed: false`: "reads the page's visibility state and a frame that came within the bound" failed.
  - `pageDrawing` given the default bound in place of its own: its case failed.
- Against `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-drawing-app.test.ts` with `--timeout 2400`, at `97920139`, 3 runs:
  - The page's answer replaced by `"prerender"` in `ASK_FRAME`: the case received `"…; the page was prerender and drew a frame within 1000 ms"`.
  - `FRAMED` made `"false"`: the case received `"…; the page was visible and drew no frame within 1000 ms"`.
  - The `pageDrawing` call removed from `BuiltApp.until` in `apps/desktop/test/built-app.ts`: the case received `"the window never showed a state that never holds"`.
- The first two app runs, at `55f81fd4` with the default 300 s bound, timed out while they waited for the machine's turn behind other worktrees' runs. Their logs say "timed out after 300s: no verdict". They measured nothing, and the runs above replaced them.

**No case and no mutation run cover the words added to `comeOnto` and `untilReady`.** Each call site passes the page's `evaluate` to `pageDrawing`, whose cases are listed above. A case of either wait would hold a pane or the launch measurement for 15 s to fail on purpose. `gaps.md` *Not done* names this.

**Runs at `55f81fd4`**, each from `apps/desktop`:

- `node scripts/test-in-electron.mjs test/page-drawing.test.ts test/built-app.test.ts test/chain-gate.test.ts test/daemon-client.test.ts test/daemon-panes-claude.test.ts test/file-sizes.test.ts test/gate.test.ts test/layers.test.ts test/suite-turn.test.ts`: 9 files and 126 cases passed.
- `pnpm run typecheck` exited 0. It exited 0 again at `97920139`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 24 files passed and 3 skipped, and 258 cases passed and 11 skipped. The run took 82.6 s, and its longest file was `test/daemon-restart.test.ts` at 36.7 s. The display was on and the lid was open: `ioreg` read `"AppleClamshellState" = No` after the phase's runs.
- At `97920139`, only `page-drawing-app.test.ts` changed, and the baseline of each of the three app mutation runs passed it. That file was the one whose change reached the batch.

**The run on the real path for S5** is the case of `apps/desktop/test/page-drawing-app.test.ts`. It starts the built app in the background with the display on, lets `until("false", …, 300)` reach its bound, and reads the failure's words in the same run. It passed in the batch above and in each baseline at `97920139`.
