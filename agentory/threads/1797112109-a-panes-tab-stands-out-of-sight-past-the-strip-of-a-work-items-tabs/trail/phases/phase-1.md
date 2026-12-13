# Phase 1: 1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs

## What this phase found

### The least width, from the run

`LEAST_WIDTH` in `apps/desktop/src/main/window-size.ts` is 1,230 points. It was taken from a probe run on 2026-12-13, on the working tree that `91c871c85` then committed. The probe was a built-app file in `apps/desktop/test`, run once and removed. It started the app of `apps/desktop/test/terminal-pane.ts` and read the boxes of the view's head at the app's size, then at window widths set from the main process.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_least.test.ts
PROBE 1440 {"inner":1440,"header":[256,952,0,52.2],"heading":[274,481.9,8,43.2],"actions":[493.9,934,13.6,37.6],"actionsScroll":440,...,"headerHeight":52}
```

At 1,440 the head's buttons, `#view-actions`, are 440.1 px wide. On a line of their own they need the sidebar's 256 px, the right column's 488 px, the head's padding of 36 px and their own 440.1 px: 1,220.1 points. The strip needs less: at 1,230 in the same run it was 466 px wide beside places' tabs of 111.7 px. 1,230 leaves about 10 px for a wider typeface (`frame/design.md` L1). In that run `setSize(1, 900)` and every width from 1,225 down left the window at `[1230, 900]`, and `getMinimumSize()` answered `[1230, 0]`. The case of row R6 in `apps/desktop/test/pane-tabs.test.ts` holds the places' tabs, "Files" with its unsaved mark, "More tabs" and the head's buttons whole at that width, with each place in front in turn. Judged against `frame/plan.md` *Alternatives considered*, the row "The least width's number", which leaves the number to the build.

### A gap of the frame, filled

`frame/design.md` *Scope* item 6 gives the window the lesser of the least width and the display's work area, whatever the start. GitHub's macOS runner has a work area 1,024 points wide (`frame/design.md` L2). There the case of row R6 would read a minimum of 1,024 and fail, and so would every case that sets the window narrower. `leastWidth` keeps `LEAST_WIDTH` in a start in the background, on any screen, as `createWindow` already keeps the window's size past a smaller screen there (`enableLargerThanScreen: background`). A person's start takes the lesser of the two. Who reads it: the orchestrator, for a correction row of *Scope* item 6; the proofer at the round. Judged against `apps/desktop/src/main/main.ts`'s comment on `enableLargerThanScreen`, and `frame/design.md` L2.

### Choices taken from `left to the build` rows

- **How the places stand still and the panes' part scrolls, and the chevron.** `#tab-strip` does not scroll. `#place-tabs` does not shrink. `#tabs` is the element that scrolls: `flex: 0 1 auto; overflow-x: auto; scrollbar-width: none`, so it is as wide as its tabs while they fit. "More tabs" is `button#tabs-more.icon-button` after `#tabs`, drawn as the path `M4 6l4 4 4-4`, and its menu opens at the button's lower left corner. Its name and tooltip are the constants `MORE_TABS` and `MORE_TABS_SAYS` of `apps/desktop/src/renderer/view/tab-strip.ts`, which the page sets. The row is `frame/plan.md` *Alternatives considered*, "How the places stand still…"; H1 holds and nothing reads the style.
- **How far one notch of a wheel scrolls.** A vertical turn scrolls the part by the event's `deltaY` in pixels; a turn counted in lines takes 40 px a line, and one counted in pages the part's width. A turn as sideways as vertical, or more, is left to the browser's own scroll. The row is "How far one notch of a wheel scrolls the panes' part".

### Decisions of the build that the next phase needs

- **The head's markup.** `#view-header` now holds `#view-heading`, the title and the branch, and `#view-actions`, which holds `#side-by-side` and `#pane-buttons` with their ids and children. The head wraps: the heading keeps a least width of 160 px, and below that the buttons take a line of their own under the branch. At the app's size the buttons stand on the title's line and the head stays 52 px high. In the probe's run the buttons stood on their own line at 1,300 and below, with the head 80 px high. Phase 2's shots of a work item's view are taken at the app's size, so they show the one-line head. No case holds the 160 px: a mutant that set it to 0 passed `pane-tabs.test.ts` (below), since at the least width the buttons need the whole line anyway.
- **The strip's resize observer watches `#tab-strip`.** It fits "More tabs" and scrolls the pane's tab in front into sight when the strip's width changes.
- **A removal the frame did not name.** `enterView` of `apps/desktop/src/renderer/work-item-view.ts` no longer resets the tab in front that the strip drew last. The mutation run below left that reset as a survivor, and no path of the page reaches it as a separate case. A view entered from another view has another pane in front, since the daemon numbers every pane apart. A view entered from another screen had its strip hidden, so the strip's width changes and the observer scrolls the pane's tab in front into sight. Row R9's case holds the second path. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*.
- **`MenuAction` gains `frontPane`** (`apps/desktop/src/renderer/view/menus.ts`), the action of an item of "More tabs"' menu.
- **The world of the strip's cases.** The new cases of `apps/desktop/test/pane-tabs.test.ts` stand after the file's other cases. All but the rewritten case of row R9 run in a second work item, "Strip of tabs". The first case that asks for it commits the records' marker to the test repository's `main`, makes the branch `strip-of-tabs`, has a second client of the daemon create the work item on that branch with no pane, and commits a cleared inspection there with `commitInspection` of `apps/desktop/test/chain-roles.ts`. The cases set the part's scroll as a person's scroll with `scrollLeft`, and none calls `scrollIntoView`. The file's `openTabMenu` still scrolls a tab into sight before its press; it is one of the 17 lines of phase 2's search.
- **Row R2's "Open file"** is the one of a changed file's row in the right column, `#view-detail section.files .file > button.quiet`.
- **Comments that named the pane bar** as the place of the buttons now name the view's head: `apps/desktop/src/renderer/view/conversations.ts`, `apps/desktop/src/renderer/view/stage.ts`, `apps/desktop/test/memory.ts` and one comment of `apps/desktop/test/screenshots-views.ts`. The search was `git grep -n -i "pane bar\|pane-bar\|pane's bar" -- apps/desktop/src apps/desktop/test apps/desktop/scripts`. The same search over `docs` finds the two sentences of `docs/design.md` that `frame/design.md` `## Rule changes` changes, which the settle writes.

### Seen red and mutation claims

Row R1's case was seen red against the code before the change, with the test file at HEAD. It failed at its press of the sheet's tab, which the old strip had scrolled out of sight under the sidebar, at `pane-tabs.test.ts:418`:

```
agentic red --from 8f1cc850 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts '--testNamePattern=holds every tab'" --timeout 400 src/renderer/index.html src/renderer/work-item-view.ts src/renderer/tab-strip.ts src/renderer/view/tab-strip.ts src/renderer/view/menus.ts src/main/main.ts
agentic red: red (exit 1 with the paths as 8f1cc8505 holds them, exit 0 at HEAD a4ffd4d9b; 2 of 6 paths did not stand at 8f1cc8505, and 2 files of HEAD's were taken out; 43.5s): a file HEAD holds under the paths did not stand at 8f1cc8505, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The logic of the strip, each of `inSight`, `outOfSight`, `scrollIntoSight`, `overflows`, `sidewaysScroll` and `moreTabsMenu`, broken one mutant at a time:

```
agentic mutate src/renderer/view/tab-strip.ts --replace … (12 pairs) --tests "node scripts/test-in-electron.mjs test/view-tab-strip.test.ts --bail=1"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (10.9s)
```

The window's least width:

```
agentic mutate src/main/window-size.ts --replace … (3 pairs) --tests "node scripts/test-in-electron.mjs test/window-size.test.ts --bail=1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The strip in the page, `apps/desktop/src/renderer/tab-strip.ts`, at `c39e9aab1`: its fit of "More tabs", its room, its scroll of the tab in front, its kept scroll, the reset at a view entered, the press of an item of the menu and its check of the daemon's list, its scroll and keyboard after the press, the wheel's two guards and direction, the observer's fit and scroll, and the menu's list of the tabs out of sight:

```
agentic mutate src/renderer/tab-strip.ts --replace … (14 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1" --timeout 400
agentic mutate: 14 mutants, 12 red, 2 SURVIVED, 0 with no verdict (459.1s)
```

The two survivors were the room read without "More tabs"' width, and the reset at a view entered. The reset is removed, as above. For the room, the case of row R3 now widens the window by a few pixels more than the panes' tabs pass the room without "More tabs", at `81e5ab0b2`. The mutant run again, whose verdict is the first line it printed:

```
agentic mutate src/renderer/tab-strip.ts --replace '(more.hidden ? 0 : more.getBoundingClientRect().width)' '0' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1" --timeout 400
red: the cases failed against the mutation (exit 1) (74.0s)
```

The window's minimum in `createWindow`, whose verdict is the first line it printed:

```
agentic mutate src/main/main.ts --replace '  win.setMinimumSize(leastWidth(screen.getDisplayMatching(win.getBounds()).workArea.width, background), 0);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1 --testNamePattern=least" --timeout 400
red: the cases failed against the mutation (exit 1) (44.6s)
```

The page's style of the head and the strip, at `81e5ab0b2`: the heading's least width, the part's least width, the part's hidden scroll bar, and the strip's growth to the bar:

```
agentic mutate src/renderer/index.html --replace … (4 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1" --timeout 400
agentic mutate: 4 mutants, 1 red, 3 SURVIVED, 0 with no verdict (105.1s)
```

Of the survivors, the part's `min-width: 0` stood on nothing, since a scroll container's automatic least width is 0, and it is removed at `ac95bb267`. The strip's `flex: 1 1 auto` survived again after row R3's case learned to read any error the page raises, and it is removed at `a4ffd4d9b`. The heading's 160 px stands, and no case holds it, as above.

### The phase boundary's runs

At `a4ffd4d9b`, in `apps/desktop`:

- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs $(cat <changed paths>)`, from the repository's top, over the 15 paths `git diff --name-only 8f1cc850 HEAD` printed, listed 75 test files. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <those 75 files>` exited 1, with one case failing: `files-view.test.ts`'s "opens a file of the Changes tab at the line where the person's selection starts…", at `files-view.test.ts:368`, where the file opened with no line marked. Its last line:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 75 files>
 Test Files  1 failed | 67 passed | 7 skipped (75)
```

  The file then passed alone twice and once slowed, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` and `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, each `Tests  9 passed (9)`. It is failing in one run of four, the run of 75 files. The phase changes no code the case presses or reads: the Changes tab's selection and its "Open file" stand in `apps/desktop/src/renderer/diff-view.ts`, which the phase does not change.
- `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts` printed `Tests  15 passed (15)`, and the same for `test/inspection-sheet-view.test.ts` printed `Tests  5 passed (5)`.
