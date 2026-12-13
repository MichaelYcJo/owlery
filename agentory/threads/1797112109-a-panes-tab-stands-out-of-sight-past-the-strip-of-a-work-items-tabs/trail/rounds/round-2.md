# Review round 2: 1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs

```iadd
target: fad3dabedc0bb14a791cacab21bc7e662c96c120, fixes 63f5b12cb..0c719fadd
```

This round verifies round 1's fix pass. It reviewed the code of the fix diff, `15fa1a5a6..fad3dabed` under `apps/desktop`, and the records that diff changed. The correction `15fa1a5a6` was read as the frame's statement.

Some facts were carried from round 1 and not established again. These are its `One subject:` lines for `apps/desktop/src/renderer/index.html` and `apps/desktop/test/screenshots-views.ts`, and its judgments of the two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` prints. This round ran both commands again. They name the same files and print the same two lines, and the fix diff changes none of the files or cases they name.

The fix pass's own runs were read as claims and not run again. These are its `agentic red` runs and its mutation run of the eight mutants over `main.ts`'s listeners. This round ran its own mutants instead (`## Probes`).

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a view entered while it stands on screen now scrolls its pane's tab in front into the part's sight. `showStrip` returns early only where the tab in front is the one it last drew and `setAnew` is false (`apps/desktop/src/renderer/tab-strip.ts:59-64`). `showView` passes `target !== front` (`apps/desktop/src/renderer/work-item-view.ts:208`), and `enterView` sets `front` to `undefined` (`work-item-view.ts:238`). So every entry that has a pane in front scrolls it into sight, the click on a notification through `openView` (`apps/desktop/src/renderer/renderer.ts:150-154`, `renderer.ts:327`) among them.

Each other way `front` changes was read to see whether a drawing that keeps the same tab in front still keeps the person's scroll. The focus of a find bar sets `front` before it draws (`apps/desktop/src/renderer/stage.ts:108`). There `setAnew` is false, and only a new pane in front scrolls the strip. A pane in front that closes clears `front` (`stage.ts:195`), and another pane then comes in front, so the strip has to scroll anyway. A place in front leaves `front` as `undefined` after its first drawing (`work-item-view.ts:223-224`). Its later drawings pass `false` and keep the drawn place. A daemon's list that keeps the same pane in front finds `target === front` and scrolls nothing. Where the strip does scroll, `scrollIntoSight` keeps the scroll of a tab already whole in sight (`apps/desktop/src/renderer/view/tab-strip.ts:38-42`). So the strip moves only where the tab in front stands out of sight.

The R9 case reaches the path. Executed: the mutant `target !== front` as `false` was red at `apps/desktop/test/pane-tabs.test.ts:383` with "the window never showed the tab in front of the view entered while it stood on screen inside the part" (`## Probes`). The case replaces the system's focus with `document.hasFocus = () => false` (`pane-tabs.test.ts:373`), and it was read for how far that reaches. The page reads the focus only to decide whether to raise a notification (`renderer.ts:378`, `renderer.ts:384`). The replacement stands only until the notification is kept and is deleted in a `finally` (`pane-tabs.test.ts:374-379`). The click then goes through the handler the page itself gave the notification (`pane-tabs.test.ts:382`). Each act of the case waits on a state the page sets: the kept notification, then the tab in sight. None waits on a span of time (`skills/code-review/when-a-case-acts.md`).

```iadd
confirms: round-1#2
```
What holds: `createWindow` reads the minimum at the window's opening and again at `moved`, `display-added`, `display-removed` and `display-metrics-changed`, and takes the three screen listeners off at `closed` (`apps/desktop/src/main/main.ts:185-195`). This is what the correction row of `15fa1a5a6` in `frame/plan.md` *Judgments of the run* asks for. The comments at `main.ts:164` and `main.ts:184`, the docstring of `leastWidth` (`apps/desktop/src/main/window-size.ts:19-27`), the changelog's line and the R7 row of `gaps.md` `## Not verified` say the same.

On cost, read and not measured: Electron 45.3.3's typings say that on macOS `moved` is an alias of `move` ("On macOS, this event is an alias of `move`", `electron.d.ts:2697`), so `fitMinimum` runs throughout a drag and not once at its end. Each call is three synchronous calls in the main process, `getBounds`, `getDisplayMatching` and `setMinimumSize`. None of them resizes the window or reaches the page, so a person should feel nothing. No drag was measured (`## Not judged`).

The build does not move or resize a window that is wider than a new work area. It lowers the minimum, so the person can narrow the window to the screen. Whether macOS shrinks the window first is the person's run of `frame/questions.md` Q3 (`## Not judged`).

The fix pass declined a logic case and gave the listeners a built-app case. That judgment holds for what the case pins: each of the four moments and the removals, and no throw after the window is gone. Executed: `pane-tabs.test.ts` passed whole at the target (`## Probes`). The case does not hold which display is read. The mutant that reads the primary display in place of the display under the window survived (`## Probes`), because a start in the background gives `leastWidth` the least width on any display. The close's sentence "the logic that decides the minimum from a work area is `leastWidth`" leaves that choice out. `gaps.md`'s R7 row names it, though: "not which display the system reads or what it does with a window wider than the new work area". It gives that row to a person, as row R7's *Verifiable how* cell does. So by *A promise is read four ways* of the plugin's `skills/code-review/SKILL.md`, the open row is no finding.

```iadd
confirms: round-1#3
```
What holds: row R6's case now sets the window 1,300 wide and reads that the heading keeps 160 px or more and that the head's buttons stand on a line of their own (`pane-tabs.test.ts:640-644`). Executed: the mutant of round 1's `evidence:` line, `min-width: 160px` as `min-width: 0` at `apps/desktop/src/renderer/index.html`, is now red at `pane-tabs.test.ts:669`, where the case read `{ headingWhole: false, ownLine: false }` (`## Probes`). The diff of `gaps.md` takes the `## Not done` paragraph on the 160 px out, as round 1's fix asked. It removes no row of `## Not verified`: the two rows it changes are reworded in place. Round 1's nit, the changelog's line `check: tests/skills/test_fold_check.py`, is gone.

What matched: the change still does what the issue asks, now with the fixes in. Executed in `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts` gave `Tests  16 passed (16)`. That run holds the cases of rows R1 to R6, R8 and R9 and the new case of the displays.

What matched: what worked before still works. A daemon's list that keeps the same pane in front still keeps the person's scroll. This was read in `showView` (above) and executed in R9's case, which passed in the run above after the notification's path, at `expect(...scrollLeft).toBe(0)`. The listeners leave with the window, and a change of a display after the window is gone throws nothing (the new case, in the same run).

What matched: the tests protect the fix at the seams the fix diff touches. The fix diff moves no unit out of a module and removes or narrows no case. It changes one call into `tab-strip.ts`, `showStrip`'s new argument, and it adds the listeners. The call was broken with the mutant `false` and the R9 case failed (`## Probes`). The listeners were broken by the fix pass's eight mutants, read as a claim.

One subject: `apps/desktop/src/renderer/index.html` and `apps/desktop/test/screenshots-views.ts` are named again by `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`. The fix diff changes neither, so round 1's `One subject:` lines for them are carried.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree, which this round labels `unverified` | the broad gate | the orchestrator, by its broad run |
| Row R7 at the moments the correction of `15fa1a5a6` adds. First, which display the system reads at a move; the mutant that reads the primary display survived. Second, what macOS does with a window already wider than a new work area, which the build does not resize. Third, whether a drag across displays, which calls `fitMinimum` at each `move`, feels any different. | `apps/desktop/src/main/main.ts:185-190` | a person on such a display, through the orchestrator, as `frame/questions.md` Q3 and the R7 row of `gaps.md` name |
| Limit L1 for the check that R6's case now makes at 1,300 wide, the heading's 160 px beside the head's buttons, on machines other than the build's, the hosted runner among them | `apps/desktop/test/pane-tabs.test.ts:640-644` | the orchestrator, from `check`'s run of the pull request |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/renderer/index.html --replace 'gap: var(--space-1); min-width: 160px; }' 'gap: var(--space-1); min-width: 0; }' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts '--testNamePattern=no narrower than its least width'" --timeout 900`, in `apps/desktop` | red: `Tests  1 failed \| 15 skipped (16)`, at `pane-tabs.test.ts:669` with `headingWhole: false` |
| `agentic mutate src/renderer/work-item-view.ts --replace 'showStrip(placeInFront ?? String(target), target !== front);' 'showStrip(placeInFront ?? String(target), false);' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts '--testNamePattern=where their tabs overflow it'" --timeout 900`, in `apps/desktop` | red: `Tests  1 failed \| 15 skipped (16)`, at `pane-tabs.test.ts:383`, "the window never showed the tab in front of the view entered while it stood on screen inside the part" |
| `agentic mutate src/main/main.ts --replace 'screen.getDisplayMatching(win.getBounds()).workArea.width' 'screen.getPrimaryDisplay().workArea.width' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts '--testNamePattern=least width again from the display'" --timeout 900`, in `apps/desktop` | SURVIVED: `Tests  1 passed \| 15 skipped (16)` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts`, in `apps/desktop`, after the three mutants | exit 0, `Tests  16 passed (16)`; `git status --porcelain` printed nothing afterwards |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, from the repository's top | exit 0 each, printing the same files and lines as in round 1 |
