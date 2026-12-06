# Phase 1: 1796528573-line-comments-view-composer-case-presses-a-line-while-the-tab-draws-again

## What this phase found

**The press missed because the editor had not yet moved the file's gutter, not because the file was drawn again under the press.** The tab draws the file again at a commit's head, as #964 says, and the case already waited for that draw. A file's editor places each line's control at its next measure: after the editor is made anew, and after a card or the composer is drawn under a line. Before that measure, a control stands at the place the editor estimated for it. `BuiltApp#click` reads the control's middle and presses there, so a press read before the measure lands where the control moves away from.
- The failure on #66's branch, `NEW` where the case reads `three`, is a press of the third line's control that landed on the second line's control.
- The hosted runner's failure on #965, a press that arrived on the control and a release on `div.cm-gutter.diff-comment` saying `+++++`, is a press read before the card under the second line was measured. The release landed in the gutter beside the card.

**Red before the fix.** The red runs used copies of the file in a scratch clone of the branch at `39e2998a`, with one probe added at each start of the app. Under `PROBE_LATE_FRAMES=150`, each `requestAnimationFrame` callback of the page runs one frame after a wait of 150 ms, as on a runner whose window draws its frames late. Under `PROBE_THROTTLE=15`, the renderer is slowed with `Emulation.setCPUThrottlingRate`.
- `PROBE_LATE_FRAMES=150 OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_lc.test.ts` failed the case at the line that reads the composer after the press of the third line: expected `["three"]`, received `["NEW"]`. That is the failure seen on #66's branch (executed: `red-3.txt` of the scratch folder).
- The same command over six copies at once failed one copy, at the press of the third line after the commit of `NEW`: "its press arrived on it, its release landed on button.line-comment-add saying "+", and no click reached it" (executed: `late150b.txt`). Three copies beside the fixed file's copies, under the same condition, failed none (executed: `late150.txt`). So the old file failed in 2 runs of 10 under late frames: 1 of 1 alone, 0 of 3, then 1 of 6.
- The renderer slowed fifteenfold under `taskpolicy -c utility -d throttle` left the old file green: 1 copy alone, then 3 at once (executed: `red-1.txt`, `red-2.txt`). Frames 400 ms late also left it green in 1 run (executed: `late400.txt`). The probe measured a loop at 3.7 to 10 times its time without the slowing, so the slowing took effect.

**The fix (`7c15a9a5`).**
- `press` and `shiftPress` now wait, where they press a line's control, until each control of its file stands beside its drawn line (`besideItsLine`). They wait after the scroll that places the control, since a scroll also has the editor draw the gutter again. The condition is `offLine`'s, which the first case already reads, now built from `offLineIn`, the page's expression of it. The wait is bound at 30 s, as the file's other waits for a drawing are.
- `commitStory` now also waits until the view's facts name the commit's head (`atHead`), as `openChanges` waits for the branch's head. The window draws the view's facts and the Changes tab in one drawing (`work-item-view.ts#showView`), so once the facts name the head, the tab has read its list at that head or is reading it. `openChanges` now reads its head through the same `atHead`.
- The two frames the case waited before its Shift press after the first commit (`FRAMES_PAST`) are removed: the wait for the gutter beside its lines holds that press now.

**The guard named is what holds the case.** A copy of the fixed file without `besideItsLine` in `press` and `shiftPress` failed in 1 run of 3 under frames 150 ms late. It failed at the Shift press after the first commit, the press whose two frames the fix removed: "the window never showed the span stretched up to the second line" (executed: `late150.txt`). The fixed file under the same condition passed 10 runs of 10 (executed: `fixed-late-1.txt`, `late150.txt`, `late150b.txt`). `agentic mutate` over the case was not run: at normal speed the old file passes, so a mutant would stay green for a reason that is no gap of the case. The copy without the guard stands in for that run.

**The class.** A press of a line's control by its place on the screen, read before the file's drawing settled. The members were listed from every call of `press`, `shiftPress`, `shiftClick`, `app.click`, `pressTwice` and `focusOn` in the file (`grep -n`). The presses of a line's control are those of the first case at the lines of `data-new="2"`, `data-old="2"` and the Shift press of `data-new="3"`, and every press of a line in the composer case. Each now goes through `besideItsLine`. `focusOn` and `pressTwice` read no place on the screen, and the other presses press the bar, a card or the composer, which the editor does not move at its measure.

**Runs at `7c15a9a5`.**
- The file at normal speed: 4 passed (executed: `normal.txt`).
- The fixed file's copy slowed fifteenfold under `taskpolicy -c utility -d throttle`, five times in a row: 4 passed each time (executed: `slow-1.txt` to `slow-5.txt`).
- `pnpm --filter @owlery/desktop run typecheck` exited 0 at the tree of this commit, before it was made (executed: `typecheck-1.txt`).
- `pnpm --filter @owlery/desktop run test:app`: 34 files and 319 cases passed, 3 files and 11 cases skipped, exit 0 (executed: `test-app.txt`).

The files named above stand in `/private/tmp/claude-501/s/176091547912/scratchpad/1796528573-line-comments-view-composer-case-presses-a-line-while-the-tab-draws-again/phase-1/`.
