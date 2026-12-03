# Phase 1: 1796204885-the-screenshot-run-stops-at-the-view-tabs

## What this phase found

**The frame.** There is no frame: `routing.md` makes issue #560's *Done when* the plan. Both of its items hold against the tree, and the build kept to them. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The cause is the case, and the load is not.** Every run below is `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch folder> pnpm run screenshots` in `apps/desktop`, on 2026-12-02, with `sysctl -n vm.loadavg` read before and after. Other work items' suites ran beside each run, and the launcher's turn made several of them wait.

| Run | Tree | Load before, after | Result |
|---|---|---|---|
| 1 | `aad1a7a7`, the base | 3.33 7.27 8.68; 3.36 6.59 8.32 | failed at `tabs`, "the window never showed the blue tab's menu"; 21 files written |
| 2 | `aad1a7a7` | 3.67 6.46 8.23; 3.39 5.81 7.86 | failed the same way; 21 files written |
| 3 | `aad1a7a7` with a probe line that printed the strip's geometry before the press | 3.33 5.72 7.80; 3.79 5.39 7.52 | failed the same way |

Run 3 printed the facts the cause rests on. The tab strip `#tabs` was 244 px wide (`clientWidth`), and its tabs took 389 px (`scrollWidth`), with `scrollLeft` 0. The strip holds the inspection sheet's tab, 112 px, and the four panes' tabs. The blue tab started at x 520, and the strip ended at x 510. The press point the case read from the blue label's box was (523.66, 70.18). `document.elementFromPoint` at that point returned `button#side-by-side`. The pane bar's buttons took 323 px, and "Side by side" took 85 px. The same geometry gives the same miss at any load, so the load is not the cause. This agrees with the diagnostic in the issue's comment of 2026-12-01.

**Why the strip overflows now (read).** `hasBack` in `apps/desktop/src/renderer/view/inspection.ts` gives a work item the inspection sheet's tab once a place of its approval line has started. That arm came with `651ef138` (#537, 2026-12-01). The work item at review counts one commit at its crafter's place, so its strip gained that tab. The tabs shot committed by #445 at `3ba85fc6` on 2026-11-29 shows the same strip holding the four panes' tabs and no sheet tab. No run was made at `651ef138` and its parent, so this is read from the code and the old shot.

**The fix stands in the case.** The change is in `apps/desktop/test/screenshots-views.ts` only, in three steps.

- The view `tabs` scrolls the strip to its last tab before it presses. Then it waits until the three marked tabs stand whole in the strip. A person scrolls a strip the same way to reach a tab past its end.
- The wait allows a tab to stand less than 1 px past the strip. The strip scrolled by a whole number of pixels, and its tabs are laid out in fractions of one. A probe run at `ae14b0b0` printed `scrollLeft` 145, the strip's right edge at 509.914 and the pink tab's at 509.992. The exact comparison failed there, at the case's own new wait.
- `rightPress` waits until its point belongs to the element it aims at, and fails with the name of what stands there where it never does. `openMenu` presses through it too. A probe run printed what stood at x 4 px into the label, right after the strip scrolled. The label's box ran from y 52.18 to 86.18. At y 62, 66, 68, 69 and 69.5 the label stood there. At y 70, 70.5, 71 and 72 the strip itself stood there, `div#tabs`. So the press point at the label's bottom left, y 85.18, was refused. The green run's shot of `tabs` shows no scroll bar over the tabs, while a shot taken in a run before this wait showed one under them.

The app is not changed. The overflow is the app's layout, and a change there changes what the window draws, which this route did not take (`routing.md` *Why this way*). The overflow is named in the hand-back for the orchestrator.

**The run at the head.** At `5f09b184`, which `cdbe7529` follows with a change to one comment alone, the run passed and wrote all 74 files, with load 3.58 4.04 5.42 before and 12.36 11.10 8.41 after. It waited 173 s for the machine's turn first. The shots of `tabs` and `rename` show the work item's crafter place counting "1 commit". The re-homed row in issue #560's comment of release 0.3.2's settle asked for exactly this.

**Seen red and mutation.** The base runs 1 and 2 are the fix's red: the old press stops at `tabs`. `agentic mutate test/screenshots-views.ts` ran at `5f09b184` with the screenshot command as its cases, through a script that kept each run's output. The baseline passed with 74 files, with load 2.30 5.01 6.38 at its start. Each of the four mutants went red on the line of the guard it removed:

| Mutant | Failing line |
|---|---|
| the scroll of the strip removed | the wait "the strip with its marked tabs whole in sight" |
| the strip scrolled only to the blue tab, which leaves the pink tab cut | the same wait |
| the wait of `rightPress` made `true` | "the window never showed the blue tab's menu", the old failure |
| the scroll and the in-sight wait removed together | `rightPress` refused the press: "would land on div#pane-bar" |

The last mutant names `div#pane-bar` and not "Side by side". In this run the label was 34 px tall, so its bottom left stood under the button. In run 3 the label was 19 px tall and the point was on the button. An earlier mutation batch at `ae14b0b0` had no baseline, because the in-sight wait failed by the fraction of a pixel above. A batch at `b293eb56` had no baseline either, because `rightPress` was refused at `div#tabs`. Both failures are this phase's own steps above.

**The phase's runs.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/screenshots-views.ts` lists `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/screenshots.test.ts`. `screenshots.test.ts` runs only under the heavy command `screenshots`, which is what the runs above took. `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop` passed 24 of 24 cases. `pnpm run typecheck` in `apps/desktop` exited 0 at each commit of the phase. The repository configures no linter or formatter for `apps/desktop`.

**The same press in other files.** `git grep -n "dispatchMouseEvent" -- apps/desktop/test` lists every press a case makes through the debugging port. Besides `built-app.ts#click`, it lists raw presses in `inspection-sheet-view.test.ts`, `machine-dialog.test.ts`, `menus-app.ts`, `pane-links.test.ts`, `pane-tabs.test.ts`, `terminal-pane.ts`, `theme-controls.test.ts`, `work-item-form.test.ts` and `work-item-menu.test.ts`. They read a point from a box and press it with no check of what stands there. `pane-tabs.test.ts` presses tabs of the same strip. None of them is changed: none fails, and this work's route is the screenshot run's case. `menus-app.ts#pressItem` already checks the point before it presses.
